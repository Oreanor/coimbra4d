import { coimbraLights } from '../../cities/coimbra/lamps.ts';
import { legacyId } from '#city-defaults';
import type { Town, Ground } from './city.ts';
import type { Solids } from './solids.ts';
import { lamp, postHeight, type Lamp } from './lampFixtures.ts';
export { reach, postHeight, type Mount, type Lamp } from './lampFixtures.ts';

export function lightsFor(town: Town, ground: Ground, solids?: Solids | null): Lamp[] {
  if (!town.lighting && (!town.cityId || town.cityId === legacyId)) return coimbraLights(town, ground, solids);
  return (town.lighting?.lamps ?? []).map(site => {
    const [x, z] = site.at, turn = site.turn * Math.PI / 180;
    const height = site.mount === 'post' ? postHeight : site.height;
    return lamp({ x, z, nx: Math.sin(turn), nz: -Math.cos(turn) }, ground(x, z) + height, site.mount, site.id);
  });
}
