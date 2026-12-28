// The retaining wall below the observatory separates the high terrace from
// Rua do Arco da Traição. Interpolating across it on a 7.3 m height grid
// buried the passage under the lost São Bento arch. Continue the estimated
// 93.5 m of scripts/old/levels.json (traicao, 285.2/169.2) along the lane.
// Allow half a grid cell beyond the kerb for interpolation. This is a cut
// in the coarse surface only, not a reconstruction of a wider street.
const approach = [[283,168],[286.5,161.4],[291.5,157.5]];
export function bentoGround(x, z, year, ground) {
  if (year < 1570 || year >= 1945 || ground <= 93.5) return ground;
  let distance = Infinity;
  for (let i=1; i<approach.length; i++) {
    const [a,b]=approach[i-1], dx=approach[i][0]-a, dz=approach[i][1]-b;
    const t=Math.max(0, Math.min(1, ((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    distance=Math.min(distance, Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  if (distance>=11) return ground;
  return Math.min(ground,93.5+Math.max(0,distance-5)*1.1);
}
