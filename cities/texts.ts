// Portable projects supply their own words in the period manifest. Keep the legacy lookup API.
type Dictionaries = typeof import('./coimbra/texts.ts');
export const fallbackHeading = (year: number) => String(year);
export const VIEW_NAMES: Dictionaries['VIEW_NAMES'] = {};
export const SNAPSHOT_TEXT: Dictionaries['SNAPSHOT_TEXT'] = {};
export const PLACE_TEXT: Dictionaries['PLACE_TEXT'] = {};
export const SHEET_TEXT: Dictionaries['SHEET_TEXT'] = {};
export const YEAR_TEXT: Dictionaries['YEAR_TEXT'] = {};
export const SHEET_NOTE: Dictionaries['SHEET_NOTE'] = {};
export const PLACES_TEXT: Dictionaries['PLACES_TEXT'] = {};
