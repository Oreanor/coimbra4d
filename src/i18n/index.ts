import { ENGLISH, MESSAGES, type MessageKey } from './messages.ts';
import { getLang, LANGS, type Lang } from './locale.ts';
export { defaultLanguage, getLang, onLangChange, setLang } from './locale.ts';

export function t(key: MessageKey, params?: Record<string, string | number>): string {
  let text = MESSAGES[getLang()]?.[key] ?? ENGLISH[key] ?? key;
  if (params) for (const [name, value] of Object.entries(params)) text = text.split(`{${name}}`).join(String(value));
  return text;
}

/** one formatter per language and options: building one is slow, and HUD ranges format every frame */
const formatters = new Map<string, Intl.NumberFormat>();

/** Numbers in the current language's format (10 000 / 10,000). */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  const current = getLang();
  const key = options ? `${current}|${JSON.stringify(options)}` : current;
  let format = formatters.get(key);
  if (!format) {
    format = new Intl.NumberFormat(LANGS.find((l) => l.id === current)?.locale ?? 'en-GB', options);
    formatters.set(key, format);
  }
  return format.format(value);
}

/** "350 m" / "1.2 km" in the current language. */
export function formatDistance(meters: number) {
  return meters < 1000
    ? t('unit.m', { n: formatNumber(Math.round(meters / 10) * 10) })
    : t('unit.km', { n: formatNumber(meters / 1000, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) });
}

export { LANGS, type Lang, type MessageKey };
