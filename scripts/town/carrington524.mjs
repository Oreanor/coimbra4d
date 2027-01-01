// Rua Helena Carrington, Rua Fernando Duarte Brito and the filling station on Avenida Inês de Castro, 2026.
// Roofs and ledges off the laser of 2024, edges checked on the municipal photograph of 2024. Nº 1236 is in lib/town/parreirasBows.ts.
// See dossiers/today/rua-helena-carrington/README.md. A plane is [rise east, rise south, height at the first corner of the volume].

/** Outline as the map gives it, so that a later survey is never overwritten. */
const mapped = {
  2477: [[-492.8,976.2],[-497.9,963],[-509.3,967.5],[-503.8,980.7]],
  1662: [[-485.5,994],[-492.8,976.2],[-503.8,980.7],[-496.9,998.5]],
  1230: [[-496.9,998.5],[-492.8,1008.1],[-488.3,1006.3],[-486.5,1011.3],[-470.5,1004.5],[-475.1,993.5],[-484.2,997.2],[-485.5,994]],
  1033: [[-513.4,1021.3],[-518.8,1006.7],[-530.2,1011.3],[-529.3,1014.5],[-538.4,1018.1],[-533.9,1029.5]],
  1691: [[-530.2,1011.3],[-518.8,1006.7],[-525.7,989.4],[-537.1,994]],
  2475: [[-525.7,989.4],[-531.2,976.2],[-542.1,980.7],[-537.1,994]],
  7601: [[-554.4,985.8],[-549.9,983.9],[-551.7,978.9],[-556.2,980.7]],
  1071: [[-541.6,950.7],[-555.3,956.6],[-547.6,975.7],[-534.3,970.7]],
  8099: [[-550.8,919.2],[-547.6,916.4],[-549.9,913.3],[-553.5,916]],
  3630: [[-422.6,950.7],[-412.6,946.5],[-416.7,936.5],[-426.7,941.1]],
  768: [[-431.3,972.5],[-436.3,960.7],[-433.1,959.8],[-436.3,952],[-439,953.4],[-442.2,945.6],[-453.2,950.2],[-442.2,977.1]],
  1823: [[-451.3,879.1],[-463.2,883.6],[-451.8,901.4],[-444,898.2]],
};
/** The same plots clear of the streets, from the corner where the front begins: what the measures below are counted from. */
const plan = {
  2477: [[-509.3,967.5],[-503.8,980.7],[-492.8,976.2],[-497.9,963]],
  1662: [[-503.8,980.7],[-496.9,998.5],[-485.5,994],[-492.8,976.2]],
  1230: [[-496.9,998.5],[-492.8,1008.1],[-488.3,1006.3],[-486.5,1011.3],[-470.5,1004.5],[-475.1,993.5],[-484.2,997.2],[-485.5,994]],
  1033: [[-513.4,1021.3],[-518.8,1006.7],[-530.2,1011.3],[-529.3,1014.5],[-538.4,1018.1],[-533.9,1029.5]],
  1691: [[-518.8,1006.7],[-525.7,989.4],[-537.1,994],[-530.2,1011.3]],
  2475: [[-525.7,989.4],[-531.2,976.2],[-542.1,980.7],[-537.1,994]],
  7601: [[-549.9,983.9],[-551.7,978.9],[-556.2,980.7],[-554.4,985.8]],
  1071: [[-547,977.3],[-533.7,972.3],[-541.6,950.7],[-555.3,956.6]],
  8099: [[-549.9,913.3],[-553.5,916],[-550.8,919.2],[-547.6,916.4]],
  3630: [[-428.8,942],[-424.7,951.6],[-412.6,946.5],[-416.7,936.5]],
  768: [[-431.9,959.3],[-435.1,951.5],[-439,953.4],[-442.2,945.6],[-453.2,950.2],[-442.2,977.1],[-431.3,972.5],[-436.3,960.7]],
  1823: [[-451.3,879.1],[-463.2,883.6],[-451.8,901.4],[-444,898.2]],
};

/** Metres along the first wall and into the house. */
const frame = ring => {
  const [a, b] = ring, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], c = [0, 1].map(j => ring.reduce((s, p) => s + p[j], 0) / ring.length);
  let m = [t[1], -t[0]]; if ((c[0] - a[0]) * m[0] + (c[1] - a[1]) * m[1] < 0) m = m.map(v => -v);
  return (u, v) => [0, 1].map(j => +(a[j] + t[j] * u + m[j] * v).toFixed(2));
};
/** The town keeps outlines to a tenth of a metre: a survey that differs from its outline is not taken. */
const tenth = ring => ring.map(q => q.map(v => +v.toFixed(1)));
const flat = h => [0, 0, h];

export function carrington524Roofs(plots) {
  /** `make`: from the frame of the mapped plot to the corrected ring and either `parts` or a single roof. */
  function fit(no, floors, eaves, ridge, make) {
    const o = plots[no], was = mapped[no];
    if (!o || o.front || o.seen || o.cleared || o.edge != null || JSON.stringify(o.ring) !== JSON.stringify(was)) return;
    const { ring: own = plan[no], parts, slopes, groups, blindEdges, ...detail } = make(frame(plan[no]), plan[no]), ring = tenth(own), profile = { eaves, ridge, fullDepth: true };
    if (parts) profile.parts = parts;
    else profile.measured = { outline: ring, roof: { slopes, groups: groups ?? [slopes.map((_, i) => i)], ...detail } };
    plots[no] = { ...o, ring, edge: 0, floors, front: { from: 2026, profile, blindEdges } };
  }
  /** A block over the roof: the stair and the lift. */
  const box = (p, u0, u1, v0, v1, h, finish) => ({ ring: [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], plane: flat(h), ...(finish ? { finish } : {}) });
  // The western row stands 1.2 m nearer to the yard than on the map.
  const west = [-1.1, .45], moved = q => [q[0] + west[0], q[1] + west[1]].map(v => +v.toFixed(1));

  fit(2477, 6, 39.8, 40.35, p => ({ slopes: [[-.0838, .0357, 40.8794], [.0878, -.0316, 39.7534]], finish: 'gravel', blindEdges: [1], caps: [box(p, 4.6, 8.8, 2.1, 9, 42.65, 'tile')] }));
  fit(1662, 7, 42.1, 42.75, p => ({ slopes: [[.0947, -.035, 42.1482], [-.1017, .0403, 43.2794]], finish: 'red', blindEdges: [1, 3], caps: [box(p, 6, 10.4, 3, 8.1, 44.8), box(p, 6.3, 10.6, 8.1, 11.6, 43.3)] }));
  fit(1230, 7, 42.2, 42.2, (p, r) => {
    const inner = p(10.7, 11.9);
    return { blindEdges: [4, 7], parts: [
      { ring: [r[0], r[1], r[2], inner, r[6], r[7]], edges: [0, 1, -1, -1, 6, 7], eaves: 42.1, ridge: 42.1, planes: [flat(42)], finish: 'gravel', caps: [box(p, 3.9, 10.2, 5.7, 11.2, 44.7)] },
      { ring: [r[2], r[3], r[4], r[5], r[6], inner], edges: [2, 3, 4, 5, -1, -1], eaves: 36.2, ridge: 36.2, planes: [flat(36.2)], finish: 'slate', storeys: [2.75, 2.93, 2.93, 2.93, 3.41] },
    ] };
  });
  // The corner of the street is one storey with a terrace; behind it five storeys, beside it seven.
  fit(1033, 7, 41.8, 41.8, (_, was) => {
    const r = [...was.slice(0, 4).map(moved), was[4], was[5]], p = frame(r), a = p(4.35, 0), t = p(4.35, 3.9), d = p(4.35, 12.5);
    const l = Math.hypot(r[5][0] - r[0][0], r[5][1] - r[0][1]), s = [0, 1].map(j => +(r[0][j] + (r[5][j] - r[0][j]) * 3.9 / l).toFixed(2));
    return { ring: r, blindEdges: [1, 4], parts: [
      { ring: [a, r[1], r[2], r[3], d], edges: [0, 1, 2, -1, -1], eaves: 41.7, ridge: 41.7, planes: [flat(41.65)], finish: 'slate', caps: [box(p, 4.8, 11, 7, 12.2, 44.85), box(p, 9.8, 12.8, .9, 3, 44.5)] },
      { ring: [s, t, d, r[3], r[4], r[5]], edges: [-1, -1, -1, 3, 4, 5], eaves: 35.85, ridge: 35.85, planes: [flat(35.85)], finish: 'slate', storeys: [2.75, 2.93, 2.93, 2.93, 3.06] },
      { ring: [r[0], a, t, s], edges: [0, -1, -1, 5], eaves: 24, ridge: 24, planes: [flat(24)], finish: 'gravel', storeys: [2.75] },
    ] };
  });
  fit(1691, 7, 41.95, 42.6, (_, was) => { const ring = was.map(moved), p = frame(ring); return { ring, slopes: [[-.1039, .042, 41.95], [.0849, -.0326, 43]], finish: 'white', blindEdges: [1, 3], caps: [box(p, 9, 13, .9, 8.3, 44.85), box(p, 8.8, 13, 8.3, 12, 43.1)] }; });
  fit(2475, 6, 39.7, 40.35, (_, was) => { const ring = was.map(moved), p = frame(ring); return { ring, slopes: [[-.1113, .0439, 39.62], [.1054, -.0412, 41]], finish: 'slate', blindEdges: [3], caps: [box(p, 4.7, 9, 2.2, 9, 42.5, 'white')] }; });
  // A hut of the mains: the map has it a metre too far east.
  fit(7601, 1, 23.23, 23.23, p => ({ ring: [p(-.6, .3), p(4.2, .3), p(4.1, 5.5), p(-.8, 5.5)], slopes: [flat(23.23)], finish: 'gravel' }));
  fit(1071, 5, 37.3, 37.3, p => ({ ring: [p(0, 1.7), p(12.9, 1.7), p(13.1, 22.7), p(-.5, 22.3)], slopes: [flat(37.28)], finish: 'gravel', blindEdges: [3], caps: [box(p, -.1, 3, 8.6, 14, 39.9)] }));
  // The shed in the yard leans on the house behind it.
  fit(8099, 1, 25.3, 26.4, () => ({ slopes: [[.1686, .2329, 25.3039]], finish: 'tile', blindEdges: [2] }));
  fit(3630, 1, 26, 26, p => ({ ring: [p(-1.5, 1.2), p(9.6, 1.2), p(9.6, 14), p(-1.5, 14)], slopes: [flat(26)], finish: 'gravel' }));
  // The stair tower stands out less than on the map and a little higher than the roof.
  fit(768, 4, 34.1, 34.1, (p, was) => {
    const ring = tenth([p(3.7, 1.4), p(8.3, 1.4), p(8.3, 4.3), was[3], was[4], was[5], was[6], p(3.7, 4.5)]), rear = [p(3.7, 5.4), p(8.3, 5.4)];
    return { ring, blindEdges: [5], parts: [
      { ring: [rear[1], ring[2], ...ring.slice(3, 7), ring[7], rear[0]], edges: [-1, 2, 3, 4, 5, 6, -1, -1], eaves: 34.1, ridge: 34.1, planes: [flat(34.1)], finish: 'gravel', storeys: [3.7, 3.02, 3.02, 3.06],
        caps: [box(p, 7.8, 8.9, 9.2, 12.2, 35.6), box(p, 1, 2.3, 8, 12, 35.5), box(p, 12.8, 14, 8, 12.2, 35.4)] },
      { ring: [ring[0], ring[1], rear[1], rear[0]], edges: [0, 1, -1, 7], eaves: 34.9, ridge: 34.9, planes: [flat(34.9)], finish: 'white' },
    ] };
  });
  fit(1823, 1, 25.6, 26.05, () => ({ slopes: [[-.0418, .0127, 25.4691]], finish: 'slate' }));
}
