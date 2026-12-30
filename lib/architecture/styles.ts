import { dice } from '../town/dice.ts';

/** Reusable facade layouts. The pitch is the target spacing of adjacent axes in metres.
 * A city chooses the layouts it supports and maps them to its local builders. */
export const layouts = {
  broadBays: { name: 'Широкие проёмы первого этажа', pitch: [2.9, 3.7] },
  closedFront: { name: 'Закрытый уличный фасад', pitch: [3.4, 4.6] },
  narrowFront: { name: 'Узкий фасад с небольшими проёмами', pitch: [2.3, 3.1] },
  regularFront: { name: 'Регулярный ряд окон', pitch: [2.2, 3.1] },
  balconyFront: { name: 'Частые оси с балконами', pitch: [2, 2.6] },
  lowRise: { name: 'Малоэтажный дом', pitch: [2.8, 3.6] },
  apartment: { name: 'Многоквартирный корпус', pitch: [2.9, 3.7] },
  rural: { name: 'Сельский дом с редкими проёмами', pitch: [3, 4] },
} as const;

export type LayoutId = keyof typeof layouts;
export const choices = {
  walls: ['white', 'plaster', 'render', 'stone', 'rough', 'brick', 'concrete', 'limeSand', 'limeGrey', 'limeCream', 'yellow'],
  roofs: ['eaves', 'gable', 'hip', 'flat'],
  tiles: ['tile', 'tileOld', 'tilePale', 'slate', 'tileGlazed'],
  windows: ['sash', 'casement', 'shutter', 'lattice'],
} as const;
export type RegionalStyle = {
  [K in keyof typeof choices]?: readonly (typeof choices)[K][number][];
} & { chimneyShare?: number; dormerShare?: number };
export type FacadeProfile = { layout: LayoutId; pitch?: readonly [number, number]; variant?: RegionalStyle };

export function validateArchitecture(styles: Partial<Record<LayoutId, RegionalStyle>>) {
  if (!styles || typeof styles !== 'object' || Array.isArray(styles)) throw new Error('Invalid architecture');
  for (const [layout, style] of Object.entries(styles)) {
    if (!Object.hasOwn(layouts, layout) || !style || typeof style !== 'object' || Array.isArray(style))
      throw new Error('Invalid architecture profile ' + layout);
    for (const [key, value] of Object.entries(style)) {
      if (key === 'chimneyShare' || key === 'dormerShare') {
        if (typeof value === 'number' && value >= 0 && value <= 1) continue;
      } else if (Object.hasOwn(choices, key)) {
        const valid: readonly string[] = choices[key as keyof typeof choices];
        if (Array.isArray(value) && value.length && value.every(item => valid.includes(item))) continue;
      }
      throw new Error('Invalid architecture ' + layout + '.' + key);
    }
  }
}

export function bayPitch(profile: FacadeProfile): readonly [number, number] {
  return profile.pitch ?? layouts[profile.layout].pitch;
}

/** Nominal facade grid before measured entrances and individual openings are applied. */
export function facadeBays(profile: FacadeProfile, width: number, seed: number, centralEntry = false) {
  const [min, max] = bayPitch(profile);
  const pitch = min + (max - min) * dice(seed, 1);
  const n = Math.max(1, Math.round((width - 0.5) / pitch));
  const t = dice(seed, 2);
  const door = centralEntry || (n > 4 && t > 0.3) ? n >> 1 : t < 0.45 ? 0 : t < 0.9 ? n - 1 : n >> 1;
  return { n, door };
}

/** Axis position in metres to the right of facade centre, seen from the street. */
export const bayAt = (width: number, n: number, k: number) => ((k + 0.5) / n - 0.5) * (width - 0.5);
