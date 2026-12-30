export const reach = { watch: 0.46, niche: 0.23, oil: 0.44, gas: 1.38, short: 0.78, post: 0 } as const;
export type Mount = keyof typeof reach;
export type Face = { x: number; z: number; nx: number; nz: number };
export type Lamp = Face & { y: number; mount: Mount; site: string };
export const postHeight = 3.72;

export function lamp(face: Face, y: number, mount: Mount, site: string, along = 0, depth = 0): Lamp {
  const { x, z, nx, nz } = face, d = reach[mount] + depth;
  return { x: x + nx * d + nz * along, y, z: z + nz * d - nx * along, nx, nz, mount, site };
}
