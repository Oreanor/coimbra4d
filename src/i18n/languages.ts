const translations = [
  { id: 'en', name: 'English', locale: 'en-GB' },
  { id: 'pt', name: 'Português', locale: 'pt-PT' },
  { id: 'ru', name: 'Русский', locale: 'ru-RU' },
  { id: 'he', name: 'עברית', locale: 'he-IL' },
  { id: 'ar', name: 'العربية', locale: 'ar-SA' },
] as const;
export type Lang = typeof translations[number]['id'];
/** Legacy records have three languages. Project manifests require every enabled language. */
export type Localized = Record<'en' | 'pt' | 'ru', string> & Partial<Record<'he' | 'ar', string>>;
export const supportedLanguages: readonly Lang[] = translations.map(l => l.id);
export const localeOf = (id: Lang) => translations.find(l => l.id === id)!.locale;
export const displayYear = (year: number, lang: Lang) => year.toLocaleString(localeOf(lang), { useGrouping: false });

/** Only localize the period date, preserving numbers in names and source identifiers. */
export function datedCaption(text: string, year: number, lang: Lang) {
  const date = String(year);
  if (text === date) return displayYear(year, lang);
  if (text.endsWith(' ' + date) || text.endsWith(',' + date) || text.endsWith('،' + date))
    return text.slice(0, -date.length) + displayYear(year, lang);
  return text;
}

/** Direction is independent of whether the project has a complete translation. */
export function directionOf(tag: string): 'rtl' | 'ltr' {
  const { language, script } = new Intl.Locale(tag).maximize();
  return script === 'Arab' || script === 'Hebr' || (!script && (language === 'he' || language === 'ar')) ? 'rtl' : 'ltr';
}

export function translated<T>(value: (id: Lang) => T): Record<Lang, T> {
  return Object.fromEntries(supportedLanguages.map(id => [id, value(id)])) as Record<Lang, T>;
}

export type LanguageSet = readonly [Lang, ...Lang[]];

export function languagesFor(ids: LanguageSet) {
  return ids.map(id => translations.find(language => language.id === id)!);
}

export function primaryFirst(ids: LanguageSet, primary: Lang): Lang[] {
  return ids.includes(primary) ? [primary, ...ids.filter(id => id !== primary)] : [...ids];
}

/** The first configured language is the fallback for this project. */
export function chooseLanguage(ids: LanguageSet, saved: string | null, wanted: readonly string[]): Lang {
  const match = ids.find(id => id === saved);
  if (match) return match;
  for (const tag of wanted) {
    const base = tag.toLowerCase().split('-')[0];
    const supported = ids.find(id => id === base);
    if (supported) return supported;
  }
  return ids[0];
}
