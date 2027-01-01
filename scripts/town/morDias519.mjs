// Rua Dona Mor Dias, the four blocks of flats, 2026 (ticket 519). Roofs and lines of the walls off the laser of 2024.
// See dossiers/today/rua-dona-mor-dias/README.md. A plane is [rise east, rise south, height at the first corner of the volume].

/** Outline as the map gives it, so that a later survey is never overwritten. */
const mapped = {
  1188: [[-446.8,995.3],[-430.4,989],[-432.2,984.4],[-427.6,982.6],[-431.3,972.5],[-442.2,977.1],[-441.3,980.3],[-451.3,984.4]],
  1094: [[-451.3,984.4],[-475.1,993.5],[-470.5,1004.5],[-446.8,995.3]],
  1037: [[-533.9,1029.5],[-538.4,1018.1],[-562.6,1027.7],[-558.1,1038.7]],
  1211: [[-572.2,1031.4],[-573.1,1027.7],[-584.5,1032.3],[-580.9,1042.3],[-576.3,1040.5],[-574.5,1045.1],[-558.1,1038.7],[-562.6,1027.7]],
  65: [[-487.4,1086.6],[-525.7,1101.1],[-521.1,1112.1],[-479.6,1095.7],[-472.8,1112.5],[-483.7,1117.1],[-477.3,1132.6],[-454.1,1123.5],[-460,1108.4],[-461.8,1108.9],[-468.2,1091.6],[-466.8,1091.1],[-471,1080.2],[-474.6,1081.5],[-475.5,1080.2],[-473.2,1079.3],[-474.6,1075.6],[-476.9,1076.5],[-481.4,1064.7],[-427.2,1043.2],[-431.3,1032.7],[-501.5,1060.1],[-497.4,1070.6],[-494.2,1069.2]],
  807: [[-498.3,1067.4],[-502.4,1057.8],[-511.1,1061],[-510.2,1063.8],[-530.2,1071.5],[-531.2,1069.2],[-539.8,1072.4],[-536.2,1082]],
  937: [[-525.7,1101.1],[-528,1102.5],[-511.1,1145.4],[-503.3,1142.2],[-515.6,1109.8],[-521.1,1112.1]],
  5477: [[-519.8,1099.3],[-527.5,1078.8],[-530.2,1079.7],[-522.5,1100.2]],
  8303: [[-502.4,1038.7],[-507.4,1035],[-508.4,1035.5],[-506.5,1040.5]],
};
/** Corners the measures below are counted from; the first wall is the one on the street, or named where it is used. */
const plan = {
  1188: [[-446.4,996.5],[-430,990.2],[-432.2,984.4],[-427.6,982.6],[-431.3,972.5],[-442.2,977.1],[-441.3,980.3],[-451.3,984.4]],
  1094: [[-470,1005.9],[-446.3,996.7],[-451.3,984.4],[-475.1,993.5]],
  1037: [[-538.7,1017.4],[-562.9,1027],[-558.1,1038.7],[-533.9,1029.5]],
  1211: [[-562.8,1027.2],[-572.4,1030.9],[-573.1,1027.7],[-584.5,1032.3],[-580.9,1042.3],[-576.3,1040.5],[-574.5,1045.1],[-558.1,1038.7]],
};
/** Metres along the wall a–b and into the house, and a plane that rises inwards by `k`, `y` high at the depth `v`. */
const frame = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [t[1], -t[0]];
  return { p: (u, v) => [0, 1].map(j => +(a[j] + t[j] * u + m[j] * v).toFixed(2)),
    plane: (k, y, v, first) => [+(k * m[0]).toFixed(4), +(k * m[1]).toFixed(4), +(y + k * (first - v)).toFixed(3)] };
};

export function morDias519Roofs(plots) {
  const same = no => { const o = plots[no]; return o && !o.front && !o.seen && !o.cleared && o.edge == null && JSON.stringify(o.ring) === JSON.stringify(mapped[no]) ? o : null; };
  const set = (no, floors, eaves, ridge, ring, blindEdges, more) => {
    const o = same(no); if (!o) return;
    plots[no] = { ...o, ring, edge: 0, floors, front: { from: 2026, profile: { eaves, ridge, fullDepth: true, ...more(ring) }, blindEdges } };
  };
  const box = (p, u0, u1, v0, v1, h) => ({ ring: [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], plane: [0, 0, h] });
  {
    const m = plan[1188], { p, plane } = frame(m[0], m[1]), inner = p(17.1, 12.9);
    set(1188, 5, 36.35, 37, [p(0, .9), p(17.1, .9), p(17.1, 6.2), m[3], m[4], m[5], p(10.6, 12.9), p(-.2, 12.9)], [4, 7], r => ({ parts: [
      { ring: [r[0], r[1], r[2], inner, r[6], r[7]], edges: [0, 1, -1, -1, 6, 7], eaves: 36.35, ridge: 37, planes: [plane(.105, 36.35, .9, .9), plane(-.105, 36.4, 12.9, .9)], finish: 'tile', caps: [box(p, 9.2, 14.2, 8, 12.8, 38.8)] },
      { ring: [r[2], r[3], r[4], r[5], r[6], inner], edges: [2, 3, 4, 5, -1, -1], eaves: 33.25, ridge: 33.25, planes: [[0, 0, 33.25]], finish: 'gravel', storeys: [2.75, 2.93, 2.93, 3.34] },
    ] }));
  }
  {
    const m = plan[1094], { p, plane } = frame(m[0], m[1]), slopes = [plane(.105, 36.35, .9, .9), plane(-.105, 36.4, 12.9, .9)];
    set(1094, 5, 36.35, 37, [p(0, .9), p(25.4, .9), p(25.2, 12.9), p(-.3, 12.9)], [1, 3],
      outline => ({ measured: { outline, roof: { slopes, groups: [[0, 1]], finish: 'tile', caps: [box(p, 9.8, 13.2, 4.5, 9, 38.9), box(p, 10, 14, 9, 11.4, 37.7)] } } }));
  }
  {
    const m = plan[1037], { p, plane } = frame(m[2], m[3]), slopes = [plane(.09, 36.1, 0, 0), plane(-.09, 36.2, 11.3, 0)];
    set(1037, 5, 36.1, 36.65, [p(0, 0), p(26, 0), p(26, 11.3), p(0, 11.3)], [1, 3],
      outline => ({ measured: { outline, roof: { slopes, groups: [[0, 1]], finish: 'tile', caps: [box(p, 10.2, 14.2, 3.2, 8, 38.8), box(p, 10.4, 14, 8, 11, 37.5)] } } }));
  }
  {
    // The wing on the avenue is a storey lower and turns the corner of the yard.
    const m = plan[1211], { p, plane } = frame(m[6], m[7]), turn = p(7.4, 12.7), inner = p(0, 12.7);
    set(1211, 5, 36.1, 36.65, [m[6], m[7], p(17.5, 11.4), p(7.4, 11.4), m[2], m[3], m[4], m[5]], [1, 4], r => ({ parts: [
      { ring: [r[0], r[1], r[2], r[3], turn, inner, r[7]], edges: [0, 1, 2, 3, -1, -1, 7], eaves: 36.1, ridge: 36.65, planes: [plane(.1, 36.1, 0, 0), plane(-.1, 36.1, 11.4, 0)], finish: 'tile', caps: [box(p, .4, 5.6, 8.2, 12.5, 38.6)] },
      { ring: [turn, r[4], r[5], r[6], r[7], inner], edges: [3, 4, 5, 6, -1, -1], eaves: 33.35, ridge: 33.35, planes: [[0, 0, 33.35]], finish: 'gravel', storeys: [2.75, 2.93, 2.93, 3.44] },
    ] }));
  }
  {
    // The school: the ridges of the three ranges run along the street, those of the two arms across it. Steep planes end each arm at the ridges it runs into.
    const m = mapped[65], [t0, t1] = [(m[1][0] - m[0][0]) / 40.95, (m[1][1] - m[0][1]) / 40.95];
    // metres west of the first corner and south of it
    const west = (k, u, y) => [+(k * t0).toFixed(4), +(k * t1).toFixed(4), +(y - k * u).toFixed(3)], south = (k, v, y) => [+(k * t1).toFixed(4), +(-k * t0).toFixed(4), +(y - k * v).toFixed(3)];
    const slopes = [
      south(.52, -24.6, 38.5), south(-.5, -24.6, 38.5),
      south(.5, 6, 38.45), south(-.5, 6, 38.45),
      south(.5, 38.2, 39.8), south(-.5, 38.2, 39.8),
      west(.46, -6.2, 38.4), west(-.46, -6.2, 38.4), south(3, -24.6, 38.5), south(-3, 6, 38.45),
      west(.46, -9.2, 38.3), west(-.46, -9.2, 38.3), south(3, 6, 38.45), south(-3, 38.2, 39.8),
    ];
    set(65, 3, 35.6, 39.8, m, [], outline => ({ measured: { outline, roof: { slopes, groups: [[0, 1], [2, 3], [4, 5], [6, 7, 8, 9], [10, 11, 12, 13]], finish: 'tile' } } }));
  }
  const flat = (no, first, y, blind = []) => { const r = [...mapped[no].slice(first), ...mapped[no].slice(0, first)]; set(no, 1, y, y, r, blind, outline => ({ measured: { outline, roof: { slopes: [[0, 0, y]], groups: [[0]], finish: 'gravel' } } })); };
  flat(807, 3, 27.4, [5]); flat(937, 1, 27.5, [4, 5]); flat(5477, 0, 26.95, [1, 3]); flat(8303, 0, 25.2);
}
