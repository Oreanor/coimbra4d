import type { Detail, MeshKit } from '../town/build.ts';
import type { Ground, House } from '../town/city.ts';
import { drawHouseBody } from '../town/houses.ts';
import { houseLook, type HouseFeatures } from './builders.ts';
import { bayPitch, type FacadeProfile } from './styles.ts';

export { layouts, choices, bayAt, bayPitch, facadeBays, validateArchitecture, type FacadeProfile, type RegionalStyle, type LayoutId } from './styles.ts';
export { houseLook, type HouseFeatures } from './builders.ts';

export type TypicalHouse = Pick<House,
  'at' | 'turn' | 'w' | 'd' | 'floor' | 'foot' | 'floors' | 'seed' | 'kind' | 'joined' | 'outline' | 'land'
>;

/** Draw an ordinary house from an explicit profile. A city supplies its own site, materials and options. */
export function buildTypicalHouse(
  kit: MeshKit, profile: FacadeProfile, site: TypicalHouse, detail: Detail,
  features: HouseFeatures = {}, ground?: Ground,
) {
  const [min, max] = bayPitch(profile);
  if (!(min > 0 && max >= min && Number.isFinite(max))) throw new RangeError('Invalid facade pitch');
  const { at, turn, w, d, floor, foot, floors, seed, kind, joined, outline, land } = site;
  if (![...at, turn, w, d, floor, foot].every(Number.isFinite) || w <= 0 || d <= 0 ||
      !Number.isInteger(floors) || floors < 1 || !Number.isSafeInteger(seed) || seed < 0 ||
      (outline && (outline.length < 3 || !outline.every(p => p.every(Number.isFinite))))) {
    throw new RangeError('Invalid house dimensions, outline or seed');
  }
  const h: House = { at, turn, w, d, floor, foot, floors, seed, kind, joined, outline, land };
  const look = houseLook(profile, h, features, ground);
  drawHouseBody(kit, h, look, detail, profile.layout === 'closedFront');
  return look;
}
