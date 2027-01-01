import { asset } from '@/config/basePath';
import { graphicsQuality } from '@/game/graphicsQuality';
import { CITY, CITY_ORIGIN, NEAR_AT, NEAR_REACH } from '../../cities/active';
import { project } from '../../cities/project';
import type { Level } from '../../lib/looks/level';
import { mapFile } from '../../lib/maps/file.mjs';
import { GRID } from '../../lib/maps/format';
import { limitedNetwork, mapLoading } from '../../lib/maps/loading';
import { MapReader, type MapStart } from '../../lib/maps/reader';
import { hasPlants, SNAPSHOTS } from '../../lib/snapshots';
import type { HouseLayer } from '../../lib/town/trust';
import { plainIn } from '../../lib/town/years';
import { TownMap } from '../../lib/TownMap';

export function mapFactory(
  container: HTMLElement,
  p: URLSearchParams,
  level: Level,
  currentHour: () => number,
  currentLayer: () => HouseLayer,
) {
  const here = (path: string) =>
    new URL(asset(path), location.origin).href.replace(/%7B/g, '{').replace(/%7D/g, '}');
  const town = p.get('town') !== '0';
  const network = (navigator as Navigator & { connection?: Parameters<typeof mapLoading>[2] }).connection;
  const { prepared, preload } = mapLoading(p, process.env.NODE_ENV === 'production', network);
  const compiled: Record<string, MapStart> = prepared
    ? JSON.parse(process.env.NEXT_PUBLIC_COIMBRA_MAPS || '{}')
    : {};
  const pack = (year: number) => compiled[year + '-medium'];
  const reliefFiles: Record<string, string> = limitedNetwork(network)
    ? {}
    : JSON.parse(process.env.NEXT_PUBLIC_COIMBRA_RELIEF || '{}');
  const make = (point: number, beside?: TownMap) => {
    const snapshot = SNAPSHOTS[point];
    const start = pack(snapshot.year);
    const relief = reliefFiles[snapshot.year + '-medium'];
    const reader = start ? new MapReader(start, snapshot.year, GRID.medium, here, town) : undefined;
    let map: TownMap;
    try {
      map = new TownMap({
        beside,
        container,
        center: CITY_ORIGIN,
        zoom: 16,
        pitch: 80,
        bearing: 0,
        maxPitch: 175,
        region: CITY.region,
        level,
        town: town ? here(snapshot.town) : undefined,
        reader,
        reliefUrl: !start && relief ? here(mapFile(relief)) : undefined,
        place: {
          year: snapshot.year,
          tiles: here(snapshot.tiles),
          dem: here(snapshot.dem),
          plants: hasPlants(snapshot.id) ? here(snapshot.plants) : '',
          leaves: hasPlants(snapshot.id)
            ? here((project ? project.settings.assetRoot : '/plants') + '/leaves.webp')
            : '',
          at: NEAR_AT,
          reach: NEAR_REACH,
          far: here(snapshot.far),
          plain: plainIn(snapshot.year),
        },
      });
    } catch (error) {
      reader?.close();
      throw error;
    }
    map.setRelief(true);
    map.setInteractive({ pan: false, rotate: false });
    map.setHour(currentHour(), true);
    map.showHouses(currentLayer());
    map.applyLook(graphicsQuality('ultra', window.devicePixelRatio || 1));
    return map;
  };
  return { make, preload: preload && level !== 'low' };
}
