// The lower connection between the four teaching wings is at 68.1 m.
// The ground returns in the courts to its north cluster at 65 m. Taper
// the cut within the block, keeping both parallel streets at their grade.
// Only lower the coarse DEM where necessary. Never raise the eastern end.
export function informaticsGround(x, z, height) {
  if (x < 786 || x > 906 || z < 2488 || z > 2534) return height;
  const rim = Math.max(0, (801-x)/15, (x-893)/13, (2506-z)/18, (z-2525)/9);
  return height - Math.max(0,height-64.7) * (1-rim*rim*(3-2*rim));
}
