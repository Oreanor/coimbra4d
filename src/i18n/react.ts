'use client';
import { useSyncExternalStore } from 'react';
import { defaultLanguage, getLang, onLangChange, type Lang } from './locale.ts';

/** Re-render a component when the language changes. Client components only. */
export function useLang(): Lang {
  return useSyncExternalStore(onLangChange, getLang, () => defaultLanguage);
}
