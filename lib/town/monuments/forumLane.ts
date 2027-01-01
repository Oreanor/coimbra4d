// The lane under the deck of Forum Coimbra and the forecourt of its yard (laser survey of 2024: bare ground at 61.8-63.1 m between walls that hold 65.9-68 m).
// The drawn land, whose points lie ten metres and more apart, ran over it as a slope and buried its doors: scripts/land.mjs lets it down here, and the centre brings the lane itself.
export const LANE: [number, number][] = [[-1492.6, -201], [-1487.3, -200.4], [-1485.8, -198.7], [-1477.6, -185], [-1470, -169], [-1476, -156], [-1524, -150], [-1524, -156.6], [-1518, -159.1], [-1511.4, -161.6], [-1506.2, -164.2], [-1503.7, -168.4], [-1503.5, -174], [-1504.7, -179.4], [-1506.8, -184.8], [-1508.4, -187], [-1505.3, -189.6], [-1502.9, -188.4], [-1499, -191.2], [-1493.5, -194.7]];
/** How high the lane lies, m over the sea. */
export const laneLevel = (x: number, z: number) => 61.92 + 0.05 * Math.max(0, -1495 - x) * Math.min(1, Math.max(0, (z + 182) / 15));
/** The same, null beside the lane. */
export function forumLane(x: number, z: number) {
  let on = false;
  for (let i = 0, j = LANE.length - 1; i < LANE.length; j = i++) { const [a, b] = LANE[i], [c, d] = LANE[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) on = !on; }
  return on ? laneLevel(x, z) : null;
}
/** What one walks on here: the lane, and the parking over the way in, 68.06 m. In the town's metres. */
export const FORUM_FLOORS: { ring: [number, number][]; height: number; slope?: (x: number, z: number) => number }[] = [
  { ring: LANE, height: 61.92, slope: laneLevel }, { ring: [[-1499, -191.5], [-1514, -179.5], [-1519.5, -176.5], [-1528, -190], [-1513, -205], [-1503.5, -198]], height: 68.06 },
];
/** What stops one: the whole centre but the walk over the lane, under which one passes. */
export const FORUM_BODY: [number, number][] = [[-1505, -382], [-1539, -378], [-1588, -348], [-1613, -323], [-1599, -293], [-1607, -286], [-1605, -269], [-1569, -246], [-1556, -227], [-1523, -243], [-1503.5, -198], [-1499, -191], [-1490.2, -196.5], [-1487.5, -200], [-1478.1, -184.9], [-1466, -166], [-1427, -189], [-1399, -226], [-1387, -260], [-1386, -280], [-1396, -311], [-1425, -342], [-1446, -362], [-1455, -371], [-1479, -380]];
