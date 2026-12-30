// Portable builds have no built-in species. Their list comes from project.json.
import type { Species } from '../lib/species.ts';
export const SPECIES: readonly Species[] = [];
