// Isolated views only. Reuse this geometry when signing a visit so that
// a later change in the monument mesh also sends it back for review.
import { saoTiago } from '../../../../lib/town/monuments/saoTiago.ts';
export function drawNamed(kit, item) {
  if (item?.kind!=='saoTiago') return false;
  // Local coordinates. Use only the heights documented for the two streets.
  saoTiago(kit,item,(_,z)=>-3.05+5.95*Math.min(1,Math.max(0,-z/25)),0,2026);
  return true;
}
