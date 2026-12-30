import type { Lang } from '../src/i18n/languages.ts';
import type { CitySettings } from './settings.ts';
import type { Place, View } from './places.ts';

export type Words = Record<Lang, string>;
export type Site = Place & { called: Words; about: Words; today: Words; reference: string };
export type Period = {
  glow?: number;
  heading?: { town: Words; time: Words };
  name: Words; note: Words; story: { when: Words; text: Words };
  sheet: { name: Words; made: Words };
  places: Site[];
};

/** Public settings, text and navigation. Geometry and evidence files are fetched per snapshot. */
export type Project = {
  ages?: {
    epochs: readonly { to: number; colour: string }[];
    middle: readonly [number, number]; reach: number; side: number;
  };
  climate?: import('./climate.ts').Climate;
  species?: import('../lib/species.ts').Species[];
  planted?: string[];
  settings: CitySettings;
  title: Words;
  intro: Words;
  views: View[];
  periods: Record<string, Period>;
  levels: [number, number, number][];
  sources: { id: string; title: string; url: string }[];
};

const packed = process.env.NEXT_PUBLIC_CITY_PROJECT;
export const project: Project | null = packed ? JSON.parse(packed) : null;
