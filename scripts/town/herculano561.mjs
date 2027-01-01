// Rua Alexandre Herculano, 2026, ticket 561: roofs of the low buildings in the yards on both sides of the street, off the laser of 2024.
// Nobody has seen their walls. See dossiers/today/alexandre-herculano/yards-561.md. A plane is [rise east, rise south, height at the first corner of the plan].
import { fitting } from './aveiro546.mjs';

/** Outline as the map gives it, so that a later survey is never overwritten. */
const mapped = {
  2922: [[484.9,45.8],[485.4,38.5],[466.2,34.9],[464.9,41.3],[466.7,41.7],[466.7,42.7]],
  5851: [[477.6,37.2],[478.5,33.5],[463.9,30.8],[463,34.4]],
  5722: [[549.2,73.7],[549.7,64.1],[543.3,64.5],[542.8,73.2]],
  6852: [[526,65.5],[529.6,65.9],[530.1,61.8],[533.7,61.8],[534.2,59.1],[526.4,58.2]],
  7442: [[534.2,61.4],[542.4,61.8],[542.4,63.6],[545.1,63.6],[545.6,60],[534.2,59.1]],
  7767: [[529.2,36.3],[529.2,40.4],[535.1,40.4],[535.1,36.7]],
  7908: [[488.1,24],[485.4,23.5],[484.9,31.3],[487.7,31.3]],
  7999: [[535.1,36.7],[535.5,33.5],[529.6,33.1],[529.2,36.3]],
  8158: [[479.9,27.6],[479.9,30.8],[484.9,31.3],[485.4,28.1]],
};

export function herculano561Roofs(plots) {
  const fit = fitting(plots, mapped, mapped);
  /** `blind`: [first wall, walls that stand against a neighbour]. The first wall is a free one, for the town gives it windows whatever is told. */
  const lean = (no, floors, low, high, finish, [first = 0, ...blind], ...planes) => fit(no, floors, low, high, (p, ring) => ({ ring: [...ring.slice(first), ...ring.slice(0, first)], ...(blind.length ? { blindEdges: blind } : {}), slopes: planes.map(q => at => p.from(q, at)), finish }));
  // A long ridge with a hip at each end.
  lean(2922, 3, 76.6, 78.15, 'tile', [5, 1, 2], [-.0517, .2668, 78.88], [.0568, -.3008, 77.26], [.32, .06, 83.45], [-.5, -.1, 76.3]);
  lean(5722, 1, 86.8, 88.05, 'tile', [], [.0798, .0749, 88.01]);
  lean(5851, 1, 71, 71.95, 'tile', [], [-.025, .18, 71.9]);
  lean(6852, 3, 84.5, 85.85, 'tile', [], [0, 0, 85.85], [-.22, 0, 86.4]);
  lean(7442, 1, 83.9, 84.75, 'tile', [3, 3, 2], [-.093, .5455, 85.08], [0, 0, 84.7]);
  lean(7767, 1, 76.05, 77, 'tile', [], [.0291, -.2234, 76.95]);
  lean(7908, 1, 72.55, 72.95, 'gravel', [], [.1103, .0088, 72.92]);
  lean(7999, 1, 78.9, 78.95, 'gravel', [], [.0103, .0172, 78.94]);
  lean(8158, 1, 70.8, 71.7, 'gravel', [], [-.0221, .2398, 70.84]);
}
