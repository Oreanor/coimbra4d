import type { CitySettings } from '../settings.ts';

export const CITY = {
  id: 'coimbra',
  region: 'Portugal',
  presentEpoch: 'today',
  timeZone: 'Europe/Lisbon',
  languages: ['en', 'pt', 'ru'],
  primaryLanguage: 'pt',
  geography: {
    // Forum of Aeminium, under today's Museu Nacional Machado de Castro.
    origin: [-8.4257, 40.2091],
    // Offset 600 m east and 500 m south to cover the town and its margins.
    nearCenter: [-8.418634, 40.204603],
    nearRadius: 3590,
    nearZoom: 14,
    rings: [{ half: 6, cells: 32 }, { half: 14, cells: 8 }, { half: 44, cells: 4 }],
  },
  camera: { ceiling: 700, initialView: 'farBank' },
  maps: {
    standard: { width: 1600, height: 1120 },
    byEpoch: {
      // Historic view drawn from life, instead of a generated map.
      y1570: { src: '/views/hoefnagel-1598.webp', width: 2206, height: 1395 },
      // Includes the eastern extension towards Portela (scripts/map.mjs).
      today: { width: 1800, height: 1800 },
    },
  },
  // Each id is also the snapshot's public folder.
  timeline: [
    { id: 'aeminium', year: 100 },
    { id: 'y650', year: 650 },
    { id: 'qulumriya', year: 1000 },
    { id: 'kingdom', year: 1185 },
    { id: 'y1395', year: 1395 },
    { id: 'y1500', year: 1500 },
    { id: 'y1570', year: 1570 },
    { id: 'y1660', year: 1660 },
    { id: 'y1777', year: 1777 },
    { id: 'y1873', year: 1873 },
    { id: 'y1934', year: 1934 },
    { id: 'y1960', year: 1960 },
    { id: 'today', year: 2026 },
  ],
} as const satisfies CitySettings;
