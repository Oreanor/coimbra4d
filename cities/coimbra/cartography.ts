import { CITY } from './settings.ts';
import { PLACES_TEXT } from '../../lib/town/placeTexts.ts';
import { LATE } from '../../lib/town/monuments/late.ts';

// Metres per pixel and [east, south] of the city origin. The modern sheet extends to Portela.
export const mapFrame = (id: string) => id === 'today'
  ? { scale: 2.85, off: [505, 495] }
  : { scale: 1.5, off: [-187, 89] };

export const mapTitle = (year: number) => year <= 650 ? 'AEMINIVM' : year === 1000 ? 'QVLVMRIYA' : 'COIMBRA';
export const mapWaterLabels = (year: number) => [
  { at: [-8.4366, 40.2113], angle: 47, text: year < 1000 ? 'MVNDA' : 'MONDEGO' },
];
export const mapPlaceName = (id: string) => PLACES_TEXT[id]?.name[CITY.primaryLanguage];
export const mapHouseFill = (year: number) => year < 1500 ? '#b5734f' : '#a8614a';
export const highlightedStreet = (id: string) => id.startsWith('metrobus-');
export const mapMonument = (year: number, kind: string, id: string) => ({
  outline: kind === 'sereiaPitch',
  build: year === 650 && Object.hasOwn(LATE, kind) ? LATE[kind as keyof typeof LATE] : undefined,
  fill: year === 650 && id === 'forum-platform' ? '#d2ad86' : undefined,
});
