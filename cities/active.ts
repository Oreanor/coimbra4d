import { CITY as defaults, VIEWS as views, PLACES as places } from '#city-defaults';
import type { CitySettings } from './settings.ts';
import { project } from './project.ts';

export const CITY: CitySettings = project?.settings ?? defaults;
export const VIEWS = project?.views ?? views;
export const PLACES = project ? project.periods[CITY.timeline[0].id].places : places;
export const {
  origin: CITY_ORIGIN, nearCenter: NEAR_AT, nearRadius: NEAR_REACH, nearZoom: NEAR_ZOOM, rings: RINGS,
} = CITY.geography;
export const CEILING = CITY.camera.ceiling;
export const YEARS = CITY.timeline;
