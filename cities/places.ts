import type { LngLat } from '../src/world3d/mercator.ts';

export type View = { id: string; at: LngLat; /** the eye over the ground, m */ height: number; /** degrees from north */ heading: number; /** degrees over the horizon */ tilt: number };

/** How well something is known: it still stands or was dug up; put together from drawings and papers; or made up by its kind. */
export type Trust = 'known' | 'restored' | 'guess';
/** What has a name; the words are in texts.ts, in three languages. */
export type Place = {
  id: string;
  at: LngLat;
  /** how high over the ground its name hangs, m */
  up: number;
  trust: Trust;
  /** how we know */
  source: { text: string; url: string };
};
