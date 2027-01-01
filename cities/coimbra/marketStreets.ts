import type { House } from '../../lib/town/city.ts';

// Where Qulumriya is taken to have traded about 1000. Stalls round the great mosque are the rule of an Islamic town (Martínez Cebrián 2019, PDF 40), and the mosque is
// held to have stood where the Sé Velha does. The way from there down to the gate is the street of the shops, "das tendas", in papers of the 12th and 13th centuries
// (Alarcão 2008, pp. 84-86). That it was one in 1000 already, and which houses had a shop, are an assumption.
type P = readonly [number, number];
export const TRADE: readonly { id: string; line: readonly P[]; half: number; closed?: true }[] = [
  { id: 'rua-de-quebra-costas-900', half: 2.25, line: [[-244.8, 39.9], [-202.3, 25.3], [-190.5, 22.6], [-187.3, 28.5], [-158.1, 26.2], [-151, 21]] },
  { id: 'largo-da-se-velha-900', half: 0, closed: true, line: [[-155, 14], [-142, 1], [-124, 11], [-114, 10], [-84, 17], [-83, 25], [-93, 24], [-131, 26], [-132, 46], [-136, 46], [-147, 55], [-156, 46], [-150, 38], [-144, 31], [-155, 25]] },
];

/** Does the house look out on the street of the shops or on the place before the mosque? */
export function onMarket({ at: [x, z], turn }: Pick<House, 'at' | 'turn'>): boolean {
  const a = turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a);
  return TRADE.some(({ line, half, closed }) => line.some((p, i) => {
    const q = line[i + 1] ?? (closed ? line[0] : undefined); if (!q) return false;
    const dx = q[0] - p[0], dz = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz))), px = p[0] + dx * t - x, pz = p[1] + dz * t - z, l = Math.hypot(px, pz);
    return l - half < 3.5 && (px * nx + pz * nz > 0.7 * l || closed && l < 0.6);
  }));
}
