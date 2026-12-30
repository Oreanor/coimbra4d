/** `up`: how high it rises over the nozzle; `out`: how far it leans or throws, `dir` where to (0 is +z, a quarter +x); `wide`: its thickness. */
export type Jet = { x: number; y: number; z: number; up: number; out?: number; dir?: number; wide?: number };

export const ringJets = (
  x: number,
  y: number,
  z: number,
  r: number,
  n: number,
  jet: { up: number; out: number; wide?: number },
  inward = false,
): Jet[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    return { x: x + Math.sin(a) * r, y, z: z + Math.cos(a) * r, dir: inward ? a + Math.PI : a, ...jet };
  });
