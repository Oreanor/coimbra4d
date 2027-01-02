// Houses of today that the map of outlines lacks, 2026 only (ticket 474). They go behind the numbered list, whose numbers stay.
// Plans and roofs: the laser survey of 2024. Rua da Nogueira before clearance: Street View, March 2022, Lx4Aj-t1blRGX7_goAoRTA, tZKTl_ihXAgnBoiMdIigHA.
// The years are a guess by their looks: they serve no other epoch.
// A ring begins at the left of the street front. A slope: rise per metre east and south, height at the first corner.
const HOUSES = [
  // 1369. The 2025 orthophoto and Pedro Olaio in June 2026 (lP1M-qjX_37Gni29nzWDRg,
  // Fh_zqixlDFCdj6ovyap3Ow, 3pYPlkyHI0QQahiXUjss_A): only the street wall of 13881 stands.
  { floors: 3, built: 1890, age: [1850, 1920, 'D'], ring: [[-475.2, -264.1], [-483.4, -253.1], [-483, -252.8], [-474.8, -263.8]],
    // Keep the seed of the original plot. Only the half-metre wall occupies the ground.
    original: [[-475.2, -264.1], [-483.4, -253.1], [-474.9, -246.8], [-466.7, -257.7]],
    front: { from: 2026, wall: 'limeOld', ground: 'XXXX', entryHeads: 'aaaa', entryHalf: .94, infill: 'limeSmoke',
      entryHeights: { 1: 2.98, 2: 2.98, 3: 2.98, 4: 2.98 }, rows: ['swws', 'llll'], rowRise: [.23, .23], upperTop: 2.86,
      bracketRails: [2], balconyDetail: { 2: { pattern: 'scroll' }, 3: { pattern: 'scroll' } },
      retained: 'level', roof: 'flat', wallTies: [[0, 2, .01, .99], [0, 3, .01, .99]] },
    eaves: 30.3, ridge: 30.3 },
  // Keep the plot of 13882 in its place in the numbered survey.
  { cleared: true, floors: 2, built: 1900, age: [1850, 1945, 'D'], ring: [[-483.4, -253.1], [-488.4, -246.4], [-480.6, -240.6], [-475.6, -247.3]],
    front: { from: 2026, wall: 'white', ground: 'XX', entryColours: { 1: 'limeDark', 2: 'limeDark' }, rows: ['ww'], roof: 'eaves',
      sides: { 1: { ground: '-', rows: ['-ww'] }, 2: { ground: '-', rows: ['-'] }, 3: { ground: '-', rows: ['-'] } } },
    eaves: 25.8, ridge: 26.75, slopes: [[0.16, 0.119, 25.8], [-0.12, -0.0895, 27.27]], finish: 'slate' },
  // Botanic garden, 1370. Pedro Matias, Aug 2019, CIHM0ogKEICAgIDqzeLlJw:
  // a high barred light on the drive, a downpipe to its left. The back is unseen.
  { floors: 1, built: 1900, age: [1850, 1960, 'D'], zone: 'alta', ring: [[115, 421.8], [112.9, 410], [105, 411.4], [107.1, 423.2]],
    front: { from: 2026, wall: 'ochre', ground: 'v', raisedBase: 0.64, downpipes: [{ edge: 0, at: 0.38, finish: 'iron' }], roof: 'eaves' },
    eaves: 43.16, ridge: 45.46, slopes: [[-0.524, 0.08354, 43.157], [0.53276, -0.08987, 47.795]] },
  { floors: 1, built: 1900, age: [1850, 1960, 'D'], zone: 'alta', ring: [[112.9, 410], [112.4, 407.2], [104.5, 408.6], [105, 411.4]],
    front: { from: 2026, wall: 'limeTan', ground: '-', roof: 'eaves' }, eaves: 41.4, ridge: 41.6, slopes: [[0, 0.05, 41.5]] },
];

// Four blocks of flats on Rua Carminé Nobre (ticket 1278), built since the survey behind the map. Only the plans stand here: heights and fronts are in lib/town/carmine1278.ts.
// Off the air photograph of 2025, give or take 0.5 m. The first two were bare frames still in June 2026.
const BLOCKS = [
  { floors: 6, built: 2026, age: [2024, 2026, 'B'], ring: [[-1259.42, 220.79], [-1276.78, 233.81], [-1273.18, 238.61], [-1275.5, 240.35], [-1271.6, 245.55], [-1251.92, 230.79]] },
  { floors: 5, built: 2026, age: [2024, 2026, 'B'], ring: [[-1229.47, 306.18], [-1207.47, 290.52], [-1215.99, 278.54], [-1238, 294.2]] },
  { floors: 6, built: 2025, age: [2024, 2026, 'B'], ring: [[-1191.75, 313.32], [-1212, 329.6], [-1203.99, 339.57], [-1183.73, 323.3]] },
  { floors: 5, built: 2022, age: [2014, 2024, 'B'], ring: [[-1237.59, 339.33], [-1258.3, 354.2], [-1251.6, 363.54], [-1241.2, 356.08], [-1236.54, 362.57], [-1215.02, 347.12], [-1222.07, 337.3], [-1233.28, 345.34]] },
];

// Three the map has, but the rules left out: a lane drawn 13 m wide ran over 4068, the rectangle of the Marianos over 2279. Roofs off the same survey.
const KNOWN = {
  4068: { first: [259.6, -375.1], edge: 2, more: { front: { from: 2026, roof: 'eaves', profile: { eaves: 104.2, ridge: 105.6, fullDepth: true, measured: {
    outline: [[271.5, -374.6], [266.5, -385.6], [259.6, -375.1], [268.3, -368.7]], roof: { slopes: [[-0.22, 0.095, 104.22], [0.063, -0.139, 105.84]], groups: [[0, 1]] } } } } } },
  // Rua das Flores 21-23 (ticket 483), its front in lib/town/flores483.ts: a plot 3.7 m wide, on the coarse grid it seemed to stand in its neighbour.
  7876: { first: [-26.8, -140.2], edge: 3, more: {
    front: { from: 2026, wall: 'limeOld', ground: 'dd', rows: ['ww', 'ww'], roof: 'eaves', sides: { 1: { ground: '-', rows: ['-', '-'] }, 3: { ground: '-', rows: ['-', '-'] } },
      profile: { eaves: 97.3, ridge: 99.35, fullDepth: true, measured: { outline: [[-24.9, -143.4], [-26.8, -140.2], [-20.8, -136.1], [-19.9, -138.4]], roof: { slopes: [[0.387, 0.23, 97.3], [-0.258, -0.153, 100.75]], groups: [[0, 1]] } } } } } },
  // 1370. DGT 2024: the terrace stays at 96.15, the rim reaches 97 on all four sides.
  2279: { first: [336.7, 661.5], edge: 0, more: { floors: 1, sure: true, seen: { up: 1 }, front: { from: 2026, roof: 'flat',
    // Keep both conjectural rear openings on their existing axes. Only the door
    // rises with the slope (+.34 to +.43 above the floor), without a flight.
    sides: { 2: { ground: 'dw---', rows: [], span: [0.003, 0.997], stair: { threshold: 0.49, run: 0 },
      entryWidths: { 1: 0.9, 2: 0.918 }, entryHeights: { 1: 2.49, 2: 1.918 }, sillLift: 0.15 } },
    profile: { eaves: 96.15, ridge: 96.15, measured: {
      outline: [[336.7, 661.5], [338.1, 644.2], [327.1, 643.7], [326.2, 660.6]],
      roof: { slopes: [[0, 0, 96.15]], groups: [[0]], finish: 'gravel', caps: [
        [[336.7, 661.5], [338.1, 644.2], [337.86, 644.41], [336.5, 661.26]],
        [[338.1, 644.2], [327.1, 643.7], [327.31, 643.93], [337.86, 644.41]],
        [[327.1, 643.7], [326.2, 660.6], [326.43, 660.4], [327.31, 643.93]],
        [[326.2, 660.6], [336.7, 661.5], [336.5, 661.26], [326.43, 660.4]],
      ].map(ring => ({ ring, plane: [0, 0, 97], finish: 'white', inner: [1, 3] })) },
    } } } } },
};

// One the map has where nothing stands (ticket 501): a path between garden walls, 2.6 m wide, east of Rua da Fonte do Castanheiro.
// Inside it the laser of 2024 has ground alone, 32.3-32.8 m, and no roof; the air photograph of 2025 shows the walls. The city's own of 2024 still has a lean-to there: an epoch between 1953 and 2024 would want it back.
// Pátio da Inquisição (ticket 507): 2283 is an overgrown open court between walls in the laser of 2024 and the photograph of 2025.
// By the lift (ticket 523): 8005 is a planted slope, 2143 a walk under a wall; the laser of 2024 has no roof over either.
// Rua Rui Braga Carrington da Costa (ticket 526): 8161 is a strip 1.4 m wide under trees beside a car park; the laser has ground and leaves there.
// Rua Pedro Monteiro (ticket 612): 5226 is an overgrown plot and 4490 a paved yard; the laser has ground alone, 103-104 and 105 m, and the air photograph of 2025 shows no roof.
// Rua Nicolau Chanterenne (ticket 594): 2367 is a grove on the slope in the laser of 2024 and the photograph of 2025.
const EMPTY = { 8176: [505.5, 1528.5], 2283: [-294, -315.3], 8005: [35.3, -187.2], 2143: [36.6, -250.1], 8161: [-1132.7, 977.1], 5226: [840.2, 149.4], 4490: [868, 135.2], 2367: [348.6, -610.9] };

export function missingHouses(plots) {
  for (const [no, first] of Object.entries(EMPTY)) {
    const o = plots[no]; if (o && o.ring[0][0] === first[0] && o.ring[0][1] === first[1]) plots[no] = { ...o, cleared: true };
  }
  for (const [no, { first, edge, more }] of Object.entries(KNOWN)) {
    const o = plots[no]; if (!o || o.front || o.cleared || o.ring[0][0] !== first[0] || o.ring[0][1] !== first[1]) continue;
    plots[no] = { ...o, edge, ...more };
  }
  for (const { ring, floors, built, age } of BLOCKS) {
    const m = [0, 1].map(k => ring.reduce((s, p) => s + p[k], 0) / ring.length);
    if (plots.some(o => o && Math.hypot(o.m[0] - m[0], o.m[1] - m[1]) < 6)) continue; // the map has it by now
    const size = Math.abs(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    plots.push({ built, since: 0, age, floors, sure: true, zone: 'outer', old: false, ring, m, size, seen: { up: floors }, edge: 0 });
  }
  for (const { ring, original = ring, floors, built, age, zone = 'erva', front, eaves, ridge, slopes, finish, cleared } of HOUSES) {
    const m = [0, 1].map(k => original.reduce((s, p) => s + p[k], 0) / original.length);
    if (plots.some(o => o && Math.hypot(o.m[0] - m[0], o.m[1] - m[1]) < 3)) continue; // the map has it by now
    const size = Math.abs(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    plots.push({ built, since: 0, age, floors, sure: true, zone, old: false, ring, m, size, seen: { up: floors }, ...(zone === 'erva' && { on: 'rua-nogueira' }), edge: 0,
      ...(cleared && { cleared }),
      front: { ...front, profile: { eaves, ridge, fullDepth: true, ...(slopes && { measured: { outline: ring, roof: { slopes, groups: [slopes.map((_, i) => i)], ...(finish && { finish }) } } }) } } });
  }
}
