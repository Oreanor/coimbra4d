/** Use the same metre stations in the route planner and the coverage audit.
 * Sampling the full segment before clipping preserves the stations on the
 * last few metres of streets that continue beyond the survey boundary. */
export function santaCruzStations(streets) {
  const stations = [];
  for (const { id, kind, line, width } of streets) {
    if (kind === 'square' || id.startsWith('metrobus-')) continue;
    let previous;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1], [c, d] = line[i];
      if (Math.max(a,c) < -326 || Math.min(a,c) > -138 ||
          Math.max(b,d) < -309 || Math.min(b,d) > -158) continue;
      const n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b)));
      for (let k = 0; k <= n; k++) {
        const x = a + (c - a) * k / n, z = b + (d - b) * k / n;
        if (x < -326 || x > -138 || z < -309 || z > -158) continue;
        const key = x.toFixed(1) + ',' + z.toFixed(1);
        if (previous === key) continue;
        previous = key;
        stations.push({ id, x, z, width, radius: Math.max(2.5, width / 2 + .5) });
      }
    }
  }
  return stations;
}
