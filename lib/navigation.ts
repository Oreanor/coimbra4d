import type { View } from '../cities/places.ts';
import type { CitySettings } from '../cities/settings.ts';

export function startView(views: readonly View[], preferred: string, requested: string | null): View {
  const view = views.find(v => v.id === requested) ?? views.find(v => v.id === preferred) ?? views[0];
  if (!view) throw new Error('The city needs at least one camera view');
  return view;
}

export function isPresent(city: Pick<CitySettings, 'presentEpoch'>, id: string) {
  return city.presentEpoch === id;
}
