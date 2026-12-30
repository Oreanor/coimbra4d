import { project } from './project.ts';

if (!project) throw new Error('Missing portable city manifest');
export const CITY = project.settings;
export const VIEWS = project.views;
export const PLACES = project.periods[CITY.timeline[0].id].places;
export const fallbackTitle = project.title;
// No valid project id matches the legacy path, including an untagged snapshot.
export const legacyId: string = '';
