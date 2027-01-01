// Rua do Milagre das Rosas, 2026 (ticket 547). Roofs fitted to the laser of 2024, 0.12 m of scatter.
// See dossiers/today/rua-do-milagre-das-rosas/README.md. A plane is [rise east, rise south, height at the first corner].

/** Outline as the map gives it, so that a later survey is never overwritten. */
const mapped = {
  1224: [[-1052.9,1077.4],[-1066.1,1073.8],[-1071.6,1093.9],[-1057.9,1097]],
  1186: [[-1046.5,1052.3],[-1059.7,1048.7],[-1065.2,1068.8],[-1051.5,1072.4]],
  1423: [[-1038.7,1030.9],[-1052,1026.4],[-1058.3,1043.7],[-1045.6,1048.2]],
  5357: [[-1088.9,1070.1],[-1090.3,1074.7],[-1085.3,1076.1],[-1085.3,1077.4],[-1078.9,1079.3],[-1077.5,1073.3]],
  5378: [[-1077.5,1073.3],[-1075.7,1066.5],[-1081.1,1065.1],[-1081.6,1067.9],[-1088,1066],[-1088.9,1070.1]],
  6355: [[-1074.8,1063.3],[-1072.5,1054.6],[-1076.1,1054.2],[-1076.6,1056],[-1078.9,1055.5],[-1080.7,1061.5]],
  5806: [[-1072.5,1054.6],[-1070.2,1046.4],[-1076.1,1045.1],[-1078,1051],[-1078.9,1050.5],[-1079.8,1053.3]],
  5341: [[-1064.7,1015],[-1067,1021.3],[-1068.8,1024.1],[-1062.5,1026.8],[-1058.3,1018.1]],
  2164: [[-1139.1,1173.2],[-1144.5,1190.1],[-1134.1,1193.7],[-1129,1176.9]],
  5718: [[-1121.7,1227],[-1117.2,1222.5],[-1128.6,1217.4],[-1129.9,1222.5],[-1125.4,1224.3]],
  6103: [[-1123.1,1219.7],[-1118.1,1222.5],[-1114,1214.2],[-1118.5,1211.5]],
  6206: [[-1037.4,1029.1],[-1047.9,1017.2],[-1050.1,1024.1]],
  2583: [[-1139.5,1205.6],[-1141.3,1204.7],[-1139.5,1199.7],[-1148.2,1196.9],[-1148.6,1198.7],[-1150.9,1197.8],[-1152.7,1204.2],[-1151.8,1204.2],[-1153.7,1210.1],[-1142.3,1213.8]],
};
/** Metres along the street wall and into the house; a plane rising inwards by `k`, `y` high at the depth `v`. */
const frame = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [t[1], -t[0]];
  return { p: (u, v) => [0, 1].map(j => +(a[j] + t[j] * u + m[j] * v).toFixed(2)), plane: (k, y, v) => [+(k * m[0]).toFixed(4), +(k * m[1]).toFixed(4), +(y - k * v).toFixed(3)],
    /** Falls towards the far end of the wall. */
    end: (k, y, u) => [+(-k * t[0]).toFixed(4), +(-k * t[1]).toFixed(4), +(y + k * u).toFixed(3)] };
};

export function milagre547Roofs(plots) {
  /** The street wall comes first, its left end as seen from outside. */
  const set = (no, first, floors, eaves, ridge, slopes, more = {}) => {
    const o = plots[no];
    if (!o || o.front || o.seen || o.cleared || o.edge != null || JSON.stringify(o.ring) !== JSON.stringify(mapped[no])) return;
    const ring = [...o.ring.slice(first), ...o.ring.slice(0, first)], f = frame(ring[0], ring[1]), s = typeof slopes === 'function' ? slopes(f) : slopes;
    const box = ([u0, u1, v0, v1, h]) => ({ ring: [f.p(u0, v0), f.p(u1, v0), f.p(u1, v1), f.p(u0, v1)], plane: [0, 0, h] });
    plots[no] = { ...o, ring, edge: 0, floors, front: { from: 2026, blindEdges: more.blind ?? [], profile: { eaves, ridge, fullDepth: true,
      measured: { outline: ring, roof: { slopes: s, groups: more.groups ?? [s.map((_, i) => i)], finish: more.finish ?? 'tile', ...(more.caps && { caps: more.caps.map(box) }) } } } } };
  };
  set(1224, 1, 5, 113.5, 116.2, [[.3851,.0995,113.5859],[-.3765,-.0956,118.5795]], { caps: [[10.2,11.4,3.9,4.8,118.1]] });
  set(1186, 1, 5, 110.8, 113.4, [[.38,.0972,110.9347],[-.3777,-.0962,115.94]], { caps: [[10.2,11.4,3.9,4.8,113.9]] });
  set(1423, 1, 5, 109, 111, [[.2659,.0988,109.0909],[-.2699,-.1002,112.8268]], { caps: [[8.6,9.7,5.2,6.1,111.7]] });
  set(5357, 4, 2, 104.2, 106.8, f => [[-.4754,-.1263,103.9], f.plane(-.38, 106.5, 7)], { blind: [1], caps: [[3.2,4.1,4,5,107.8], [0,3.75,0,.22,104.95]] }); // the parapet on the left: no tiles over the street there
  set(5378, 0, 1, 100.7, 102.4, f => [[-.5107,-.1184,100.7286],[.5042,.1359,103.9223], f.end(.55, 100.75, 7), [-.0615,.1506,101.284]], { blind: [5], groups: [[0, 1, 2], [0, 3]] });
  set(6355, 0, 1, 99.1, 101, f => [[-.5177,-.1382,99.0506],[.5575,.1578,102.9445], f.end(-.6, 99.1, 0)], { blind: [1] });
  set(5806, 0, 1, 99.1, 101, f => [[-.5235,-.1295,99.081],[.5373,.139,102.8728], f.end(.6, 99.1, 8.5)], { blind: [5] });
  set(5341, 3, 2, 97.4, 99.1, [[-.4183,-.1904,97.2987],[.4239,.2097,100.786]]);
  set(2164, 2, 3, 113.75, 116.3, [[-.4126,-.1254,113.7215],[.4239,.1329,118.8538]], { caps: [[8.5,9.5,5.6,6.5,117]] });
  set(2583, 9, 2, 117, 119.4, [[-.3626,-.1136,116.8931],[.3128,.0934,121.4963]]);
  // Two low buildings without tiles on the orthophoto: a lean-to on the corner, a level deck by nº 44.
  set(5718, 2, 1, 112.5, 113.3, [[.0573,.0343,112.4401]], { finish: 'gravel', blind: [4] });
  // Behind them a small tiled house: its two walls towards the street are shared with the lean-tos.
  set(6103, 1, 1, 112.8, 114.5, [[-.4998,-.2971,112.626],[.5092,.2621,116.2315]], { blind: [2, 3] });
  set(6206, 1, 1, 95, 95.1, [[.0064,.0039,94.9693]], { finish: 'gravel', blind: [1] });
}
