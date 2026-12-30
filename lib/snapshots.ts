import { project } from '../cities/project.ts';
import { CITY } from '../cities/active.ts';
import type { CitySettings } from '../cities/settings.ts';

/** A map to look at beside the land: an old one of the time, or, where none is left, one drawn from what the snapshot is built of. */
export type Sheet = { id: string; src: string; width: number; height: number };
export type Snapshot = {
  id: string;
  year: number;
  /** the near land: what is on it, and its relief */
  tiles: string;
  dem: string;
  plants: string;
  /** the land from there to the horizon */
  far: string;
  /** the houses, walls, streets and buildings of the year */
  town: string;
  sheet: Sheet;
};
export function snapshotsFor({ timeline, maps, assetRoot = '' }: Pick<CitySettings, 'timeline' | 'maps' | 'assetRoot'>): Snapshot[] {
  return timeline.map(({ id, year }) => {
    const { src, width, height } = Object.hasOwn(maps.byEpoch, id) ? maps.byEpoch[id] : maps.standard;
    return {
      id, year,
      tiles: assetRoot+'/'+id+'/{z}/{x}/{y}.pbf',
      dem: assetRoot+'/'+id+'/dem/{z}/{x}/{y}.png',
      plants: assetRoot+'/'+id+'/plants.bin.gz',
      far: assetRoot+'/'+id+'/far.bin.gz',
      town: assetRoot+'/'+id+'/town.json.gz',
      sheet: { id, src: src ?? assetRoot+'/'+id+'/map.webp', width, height },
    };
  });
}

export function hasPlants(id: string) {
  return !project || !!project.planted?.includes(id);
}

export const SNAPSHOTS = snapshotsFor(CITY);
