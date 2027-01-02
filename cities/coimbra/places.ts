import type { Place, View } from '../places.ts';
import { CITY } from './settings.ts';

/** Where to look from first: the hill of the town, the river below it, the far bank, and high up; over Solum and Alma to the town, and before the church of Olivais. Each place is open in every year. */
export const VIEWS: View[] = [
  { id: 'hill', at: [-8.427253, 40.207294], height: 70, heading: 33, tilt: -22 },
  { id: 'river', at: [-8.431282, 40.207292], height: 36, heading: 70, tilt: -10 },
  { id: 'farBank', at: [-8.436423, 40.204495], height: 24, heading: 58, tilt: -8 },
  { id: 'high', at: [-8.434094, 40.201780], height: 300, heading: 38, tilt: -14 },
  { id: 'solum', at: [-8.398568, 40.201905], height: 130, heading: 288, tilt: -7 },
  { id: 'olivaisChurch', at: [-8.404539, 40.217922], height: 4, heading: 73, tilt: 9 },
];

/** Aeminium's; so far only what is there without the town. */
export const PLACES: Place[] = [
  { id: 'forum', at: CITY.geography.origin, up: 34, trust: 'known', source: { text: 'Alarcão, Carvalho, Silva, Zephyrus 80, 2017', url: 'https://doi.org/10.14201/zephyrus201780131146' } },
  { id: 'mondego', at: [-8.4316, 40.2069], up: 16, trust: 'guess', source: { text: 'Alarcão, Portvgalia 42, 2021', url: 'https://doi.org/10.21747/09714290/port42a8' } },
];
