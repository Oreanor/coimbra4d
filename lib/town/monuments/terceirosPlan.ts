import type {Box} from './modernParts.ts';

// Local metres along Rua da Sofia and back into the garden. CMC 2021/24,
// DGT LO-174361, dossiers/today/rua-joao-machado. Only the modern return.
export const streetRange: Box = [-13, -8.45, 6, 0];
export const upperRange: Box = [-39.4, -40, 6, -28.7];
export const courtRange: Box = [6, -49, 45.5, 0];
export const gardenRoof: Box = [-42.05, -10.7, -39.6, -8.25];
// The rear ridge recedes by 4 m in 40. Leave the cross wall at x=6.
export const rearZ = (x:number, z:number) => z - .1*(x+16);

export function terceirosFootprint(at: (x: number, depth: number) => number[]) {
  const [a, b, j] = streetRange, [l, t, , f] = upperRange;
  const [, back, end] = courtRange;
  return [at(a, 0), at(end, 0), at(end, -back), at(j, -back), at(j, -rearZ(j,t)),
    at(l, -rearZ(l,t)), at(l, -rearZ(l,f)), at(j, -rearZ(j,f)), at(j, -b), at(a, -b)];
}
