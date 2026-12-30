import { CITY } from '../../cities/active.ts';
import { legacyId } from '#city-defaults';
import { chooseLanguage, directionOf, languagesFor, type Lang } from './languages.ts';

export type { Lang };
export const LANGS = languagesFor(CITY.languages);
const STORAGE_KEY = CITY.id === legacyId ? 'cityRider.lang' : CITY.id + '.lang';
const listeners = new Set<() => void>();

export const defaultLanguage: Lang = CITY.languages[0];

function detect(): Lang {
  if (typeof window === 'undefined') return defaultLanguage;
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    /* storage blocked: fall through to the browser language */
  }
  return chooseLanguage(
    CITY.languages,
    saved,
    navigator.languages?.length ? navigator.languages : [navigator.language],
  );
}

let current: Lang = detect();
function applyLanguage(lang: Lang) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = directionOf(lang);
}
applyLanguage(current);

export function getLang() {
  return current;
}

export function setLang(lang: Lang) {
  if (lang === current || !LANGS.some((option) => option.id === lang)) return;
  current = lang;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* keep it for this session only */
  }
  applyLanguage(lang);
  for (const fn of listeners) fn();
}

/** Subscribe to language changes (the React hook lives in ./react). */
export function onLangChange(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
