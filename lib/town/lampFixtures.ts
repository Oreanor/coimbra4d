export const reach = { watch: 0.46, niche: 0.23, oil: 0.44, gas: 1.38, short: 0.78, post: 0,
  // electric, of the 1930s: a globe of milk glass on a post or on an arm of the wall, a bell on a bent arm, a bell on a wire over the street
  globe: 0, arm: 0.62, bell: 0.95, span: 0,
  // of the 1950s: a tall post with a globe, a white post with two globes and a spike, a bell on the wooden pole of the mains
  tall: 0, twin: 0, pole: 1.06,
  // of about 1960: a white steel post with an arm that goes up over the road, a long tube of light under a white hood on it
  tube: 1.7,
  // of today: a black lantern of four sides on a plain iron arm, the same on a cast bracket, three of them on a cast post; a bent mast of pale steel
  wall: 0.85, cast: 1.02, three: 0, mast: 1.5,
  // of today, in the park by the river: a white drop on a grey tube; along Avenida Navarro a straight post with one flat box of a lamp on its top
  drop: 0, plate: 0.36,
  // of today, on the Praça da República: a cast post with four lanterns round a fifth, higher one
  five: 0,
  // and on the platforms of the Metrobus, a low steel post with a flat lamp over the platform
  low: 0.3 } as const;
export type Mount = keyof typeof reach;
export type Face = { x: number; z: number; nx: number; nz: number };
export type Lamp = Face & { y: number; mount: Mount; site: string; /** where the wire of a `span` is tied to the walls */ wire?: [number, number, number][]; /** the light alone: the lamp itself is part of a monument's model */ bare?: true };
export const postHeight = 3.72;
/** How high over the ground the light of each of the 1950s burns. The tall post is measured by a passer-by on makers-109 and a man on makers-110, the twins on alta-68, the bell on delcampe-174175552. */
export const tallHeight = 4.25, twinHeight = 3.45, poleHeight = 6.5;
/** The middle of the tube on the lamps of the Calçada Martim de Freitas: the post 6.4 m, the arm 2.3 m out and 1 m up (portugal-866, six of them, good to 0.6 m). */
export const tubeHeight = 7.15;
/** Of today, off panoramas of September 2026: the middle lantern of the posts of the Portagem (8.4 m to its lid, good to 0.2 m: the camera stands 21 m away by its bearings), the heads of the masts in Rua Nicolau Chanterenne (good to 0.5 m). */
export const threeHeight = 8.25, mastHeight = 9.3;
/** The middle of the white drop in Parque Manuel Braga: two of them measured on a frame of a flight of 2026 (YeG-fXj0oyE-0177), 4.1 m to the knob, good to 0.3 m. */
export const dropHeight = 3.65;
/** The flat lamps of Avenida Navarro: two posts measured on panoramas of June 2026 by nos. 37 and 51, 8.9 and 9.3 m, good to 0.3 m. */
export const plateHeight = 9.1;
/** Over the road beside it: panorama F_Fzz81p9IruHlDTAMnpfg of June 2026, from 8.5 m, good to 0.2 m. */
export const lowHeight = 4.25;
/** The middle lantern of the cast posts on the Praça da República, 8.4 m to its lid: panoramas 3u6uEJX3MY3ji2n317_Oaw and Tvsg_6oSpCmlcFOuPxxhTw of June 2026, 29 and 27 m away, good to 0.3 m. */
export const fiveHeight = 8.25;

export function lamp(face: Face, y: number, mount: Mount, site: string, along = 0, depth = 0): Lamp {
  const { x, z, nx, nz } = face, d = reach[mount] + depth;
  return { x: x + nx * d + nz * along, y, z: z + nz * d - nx * along, nx, nz, mount, site };
}
