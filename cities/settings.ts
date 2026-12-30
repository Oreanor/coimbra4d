import type { LanguageSet } from '../src/i18n/languages.ts';
import type { LngLat } from '../src/world3d/mercator.ts';

export interface MapSheet {
  width: number;
  height: number;
  src?: string;
}

export interface CitySettings {
  id: string;
  region: string;
  assetRoot?: string;
  presentEpoch?: string;
  timeZone: string;
  languages: LanguageSet;
  primaryLanguage: LanguageSet[number];
  geography: {
    origin: LngLat;
    nearCenter: LngLat;
    nearRadius: number;
    nearZoom: number;
    rings: readonly { half: number; cells: number }[];
  };
  camera: { ceiling: number; initialView: string };
  maps: {
    standard: MapSheet;
    byEpoch: Readonly<Record<string, MapSheet>>;
  };
  timeline: readonly { id: string; year: number }[];
}
