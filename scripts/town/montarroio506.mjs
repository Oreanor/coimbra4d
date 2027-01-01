// Travessa de Montarroio, the upper bend of Rua de Saragoça, Escadas da Saragoça and Travessa Guerra Junqueiro, 2026.
// Roofs off the laser of 2024 with the municipal photograph of 2024 and the DGT one of 2025.
// See dossiers/today/travessa-de-montarroio/houses-506.md. A plane is [rise east, rise south, height at the first corner of the front].

/** Outline as mapped, so that a later survey is never overwritten, and the corner where the front begins. */
const mapped = {
  7242: [[-202.3,-350.9],[-199.1,-352.7],[-202.3,-360.5],[-206,-358.7]],
  2997: [[-153.1,-366.9],[-149.4,-369.6],[-148.5,-368.2],[-144.9,-370.5],[-148.5,-375.5],[-144.9,-377.8],[-147.6,-381.9],[-163.1,-371],[-160.4,-367.3],[-157.6,-369.2],[-156.3,-366.9]],
  6229: [[-154,-377.8],[-150.4,-380.6],[-156.7,-389.2],[-160.4,-386.5]],
  3953: [[-140.3,-355],[-140.8,-353.2],[-134.8,-352.7],[-133.9,-361],[-149,-361.4],[-149.9,-355.5]],
  3458: [[-138.9,-382.8],[-137.1,-384.2],[-140.8,-389.2],[-146.7,-383.3],[-136.7,-369.2],[-131.2,-371.4]],
  5546: [[-127.5,-353.7],[-119.8,-352.7],[-120.3,-361],[-128,-361.4]],
  5342: [[-129.8,-367.3],[-129.4,-361.9],[-120.3,-361.9],[-121.2,-371]],
  1267: [[-106.6,-365.1],[-111.6,-362.8],[-112.5,-364.1],[-115.2,-362.8],[-119.8,-371],[-120.7,-370.5],[-119.3,-350.9],[-97.9,-353.2],[-96.1,-361]],
  880: [[-136.2,-392.4],[-129.8,-384.7],[-133.5,-381.5],[-125.3,-373.7],[-113.4,-382.8],[-113.4,-386],[-126.2,-401.5]],
  1416: [[-115.2,-362.8],[-112.5,-364.1],[-111.6,-362.8],[-106.6,-365.1],[-96.1,-361],[-92,-369.6],[-107,-376],[-110.2,-376],[-119.8,-371]],
  1299: [[-76.9,-421.6],[-67.8,-426.6],[-64.2,-426.2],[-60.5,-440.3],[-68.3,-441.7],[-83.3,-433.9]],
  3618: [[-92.9,-417],[-82.9,-422.5],[-87.4,-431.6],[-97.4,-426.2]],
  4742: [[-93.3,-406.1],[-107,-416.1],[-108.8,-413.9],[-99.7,-406.1],[-102,-402.5],[-98.4,-399.7]],
  2341: [[-121.6,-426.2],[-122.1,-427.1],[-123,-426.6],[-124.8,-428.4],[-123.9,-429.4],[-127.5,-433.5],[-127.1,-434.8],[-142.1,-437.6],[-142.6,-435.7],[-129.4,-419.3]],
  5368: [[-147.2,-443],[-145.8,-443],[-142.1,-452.6],[-149,-455.4],[-151.3,-449.4]],
  2428: [[-16.7,-483.6],[-19,-483.2],[-29.5,-474.5],[-24,-467.2],[-15.4,-474.5],[-11.3,-473.6],[-9.4,-482.3]],
  7766: [[-29.5,-465.4],[-27.2,-466.8],[-31.8,-472.7],[-34.5,-469.9]],
  1783: [[-52.8,-461.3],[-37.2,-475],[-48.7,-480.9],[-53.2,-472.7],[-56.9,-475],[-61.4,-466.3]],
  3086: [[-31.8,-467.2],[-35,-463.1],[-38.6,-467.2],[-46.4,-459.9],[-42.7,-456.3],[-41.8,-457.2],[-36.8,-451.7],[-34.1,-454],[-32.2,-459],[-30.4,-462.2],[-29.5,-461.7],[-28.6,-464.5]],
  3492: [[-65.1,-468.1],[-70.1,-459.5],[-61,-454.4],[-52.8,-461.3]],
};

/** The same plane told from another corner. */
const from = ([ax, az], [bx, bz], planes) => planes.map(([x, z, h]) => [x, z, h + x * (bx - ax) + z * (bz - az)]);
const stack = (x, z, h, w = .6, d = w) => ({ ring: [[x, z], [x, z + d], [x + w, z + d], [x + w, z]], plane: [0, 0, h], chimney: true });
const all = (slopes) => [slopes.map((_, i) => i)];

export function montarroio506Roofs(plots) {
  /** `parts`: function of the turned outline giving separate volumes; otherwise one roof over the whole ring. */
  function fit(no, edge, floors, eaves, ridge, slopes, { groups, parts, ring, blindEdges, ...detail } = {}) {
    const o = plots[no], was = mapped[no];
    if (!o || o.front || o.seen || o.cleared || o.edge != null || JSON.stringify(o.ring) !== JSON.stringify(was)) return;
    const own = ring ?? was, outline = [...own.slice(edge), ...own.slice(0, edge)], profile = { eaves, ridge, fullDepth: true };
    if (parts) profile.parts = parts(outline);
    else profile.measured = { outline, roof: { slopes, groups: groups ?? all(slopes), ...detail } };
    plots[no] = { ...o, ring: own, edge, floors, front: { from: 2026, profile, blindEdges } };
  }

  fit(7242, 0, 2, 52.4, 53.4, [[.0469, .1208, 53.3638]]);
  // Hips over the bend of the lane, a taller block at the back, a flat deck to the west.
  fit(2997, 10, 4, 67.7, 71.9, [], { parts: r => {
    const back = [-151.9, -378.9], nook = [-150.2, -374.4], side = [-159.3, -373.5];
    const eave = 70.75, at = (p, q) => { // a low slope rising from one wall of the tower
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
    const tower = [r[5], r[6], r[7], back, nook], mid = [0, 1].map(j => tower.reduce((s, p) => s + p[j], 0) / 5);
    const hips = tower.map((p, i) => { let n = at(p, tower[(i + 1) % 5]); if ((mid[0] - p[0]) * n[0] + (mid[1] - p[1]) * n[1] < 0) n = n.map(v => -v);
      const k = .5, [x, z] = [n[0] * k, n[1] * k]; return [x, z, eave + x * (tower[0][0] - p[0]) + z * (tower[0][1] - p[1])]; });
    return [
      { ring: [...r.slice(0, 6), nook, back, side, r[10]], edges: [0, 1, 2, 3, 4, -1, -1, 7, -1, 10], eaves: 67.7, ridge: 71.2,
        planes: from([-156.3, -365.9], r[0], [[.3518, .4987, 72.4952], [-.324, -.4776, 68.2271], [-.4733, .2974, 74.0202], [.4955, -.3561, 67.6752]]) },
      { ring: tower, edges: [5, 6, 7, -1, -1], eaves: eave, ridge: 71.9, planes: hips },
      { ring: [side, r[8], r[9], r[10]], edges: [7, 8, 9, -1], eaves: 67.27, ridge: 67.27, planes: [[0, 0, 67.27]], finish: 'gravel' },
    ];
  } });
  fit(6229, 1, 2, 64.6, 65.6, [[-.1649, .1243, 64.6865]]);
  fit(3953, 3, 2, 63.1, 65.85, [[-.3314, -.0318, 63.0876], [.3495, .047, 68.8265]], { caps: [stack(-137.6, -360.4, 65.6, .75, .6)] });
  // The tiles end at the terrace: the north corner of the mapped plot is a yard.
  fit(3458, 5, 1, 62.4, 63.3, [[-.0434, -.0155, 62.7758]], { finish: 'tile', blindEdges: [5],
    ring: [[-138.9,-382.8],[-137.1,-384.2],[-138.1,-385.5],[-145.3,-384.7],[-146.7,-383.3],[-136.7,-369.2],[-131.2,-371.4]] });
  fit(5546, 0, 2, 63.5, 65.35, [[-.0384, .4984, 66.7146], [.047, -.4977, 63.6287], [.4658, -.055, 63.5437]]);
  fit(5342, 3, 2, 64.95, 67.2, [[.1443, .4005, 64.9904], [-.0362, -.4009, 68.9195]]);
  // The shed over the yard: red sheets with strips of white.
  fit(1267, 5, 1, 62.4, 64.2, [[.0056, .0858, 62.4431]], { finish: 'red', panels: [-117, -112, -107, -102].map(x => (
    { kind: 'skylight', corner: [x, -359.5], across: [1, 0], up: [0, 5.5] })) });
  // Two blocks: the roof up the street lies a metre and a half over the one at the crossing.
  fit(880, 3, 5, 76.3, 79.75, [], { parts: r => {
    const cut = [-119.5, -393.4];
    return [
      { ring: [r[0], r[1], r[2], cut, r[5], r[6]], edges: [0, 1, 2, -1, 5, 6], eaves: 76.1, ridge: 79.3, storeys: [3.05, 2.83, 2.83, 2.83, 2.56], caps: [stack(-122.7, -383.2, 79.8, .9, .7)],
        planes: [[.2281, -.1943, 76.3537], [-.2576, .216, 81.247], [-.2335, -.2779, 76.2058]] },
      { ring: [cut, r[3], r[4], r[5]], edges: [2, 3, 4, -1], eaves: 76.8, ridge: 79.75, storeys: [3.05, 2.83, 2.83, 2.83, 3.26], caps: [stack(-128.6, -391.6, 80, .9, .7)],
        planes: from(r[0], cut, [[.2281, -.1943, 76.3537], [-.2668, .229, 82.93]]) },
    ];
  } });
  fit(1416, 7, 4, 75.9, 78.4, [[-.1856, .4155, 76.0541], [.189, -.4381, 80.2189], [.2241, .4479, 75.5181], [-.1164, -.3249, 79.9342], [-.4397, -.2027, 84.8973]],
    { groups: [[0, 1, 2, 4], [0, 2, 3, 4]], caps: [stack(-108.4, -368.9, 79.1, .9, .7), stack(-98.6, -366.5, 78.9, .9, .7)] });
  fit(1299, 4, 5, 97.4, 99.75, [[.1691, .3095, 97.3571], [-.1634, -.3032, 101.7922], [-.0508, .305, 97.2012], [.0507, -.3041, 101.8664]], { groups: [[0, 1, 2], [0, 2, 3]] });
  fit(3618, 2, 3, 89.6, 91.95, [[.2017, .3768, 89.715], [-.1988, -.3804, 94.0447]], { blindEdges: [3] });
  // One low slope along the bank, a flat deck over the wider end.
  fit(4742, 0, 2, 75.1, 76.8, [[.2403, -.257, 76.6667], [0, 0, 75.12]], { groups: [[0], [1]] });
  // Shops with an open terrace over the sharp corner, three storeys behind it.
  fit(2341, 8, 4, 84.4, 87, [], { parts: r => {
    const o = [-127.1, -434.8], street = [-138.6, -430.73], stairs = [-138.9, -437];
    return [
      { ring: [street, ...r.slice(1, 9), stairs], edges: [0, 1, 2, 3, 4, 5, 6, 7, 8, -1], eaves: 84.4, ridge: 87,
        planes: from(o, street, [[-.3901, .3095, 82.6396], [.4261, -.3405, 91.0098], [-.3053, -.3506, 88.9359], [.5239, .1166, 89.4058], [-.084, .3717, 84.1903]]) },
      { ring: [r[0], street, stairs, r[9]], edges: [0, -1, 8, 9], eaves: 74.85, ridge: 74.85, planes: [[0, 0, 74.85]], finish: 'gravel' },
    ];
  } });
  // Two garages under a terrace dug into the slope.
  fit(5368, 4, 1, 75.7, 75.7, [[0, 0, 75.7]], { finish: 'gravel' });
  fit(2428, 1, 4, 105.9, 108.9, [[.2991, .3503, 106.0157], [-.3005, -.3526, 109.9696], [-.0941, .4413, 106.2363], [.1095, -.4446, 109.6798]], { groups: [[0, 1, 2], [0, 2, 3]] });
  fit(7766, 2, 1, 94.6, 95.5, [[-.1716, .1565, 94.6233]]);
  // Two low roofs, the upper one a storey higher up the lane.
  fit(1783, 0, 4, 99.5, 101.1, [], { parts: r => {
    const cut = [-44.75, -468.37];
    return [
      { ring: [r[0], cut, r[3], r[4], r[5]], edges: [0, -1, 3, 4, 5], eaves: 99.4, ridge: 101.1, planes: [[-.0724, .1265, 100.7433], [.079, -.1332, 99.4991]] },
      { ring: [cut, r[1], r[2], r[3]], edges: [0, 1, 2, -1], eaves: 101.2, ridge: 102.3, planes: from(r[0], cut, [[-.0745, .1339, 104.0865], [.0705, -.1322, 99.8862]]) },
    ];
  } });
  fit(3086, 2, 2, 97.6, 100.3, [], { parts: r => [
    { ring: [...r.slice(0, 8), r[11]], edges: [0, 1, 2, 3, 4, 5, 6, -1, 11], eaves: 97.6, ridge: 100.3, caps: [stack(-39.1, -460.6, 101.1, .8, .6)],
      planes: [[-.4454, -.2008, 102.1513], [.3822, .4398, 97.5846], [-.403, .3611, 97.3127], [.4648, -.4105, 103.5479]] },
    // A lower wing to the yard above.
    { ring: r.slice(7), edges: [7, 8, 9, 10, -1], eaves: 94.6, ridge: 97, planes: from(r[0], r[7], [[.3254, .3257, 95.4973], [-.336, -.005, 100.5304]]) },
  ] });
  fit(3492, 2, 4, 99.9, 101.3, [[-.0634, .1137, 101.2144], [.0604, -.1124, 100.1434]]);
}
