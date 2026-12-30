'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { setLang } from '@/i18n/locale';
import { LANGS, type Lang } from '@/i18n/locale';
import { UI, say } from '../lib/uiText';
import type { VoiceChoice } from '../lib/narration';
import { VoicePicker } from './Narration';
import { LEVELS, type Level } from '../lib/looks/level';

// The wheel in the corner: language, paper, graphics, voice, fountain sound and the way to the keys.

export type Theme = 'light' | 'dark';
const THEMES: readonly Theme[] = ['light', 'dark'];

export default function Settings({ lang, theme, onTheme, level, onLevel, waterSound, onWaterSound, onVoice, onKeys, hidden }: {
  hidden: boolean;
  /** how rich the picture is; another one loads the page again, at the same place */
  level: Level; onLevel: (level: Level) => void;
  onVoice: (choice: VoiceChoice) => void;
  lang: Lang; theme: Theme; onTheme: (theme: Theme) => void; waterSound: boolean; onWaterSound: (on: boolean) => void; onKeys: () => void;
}) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open || hidden) return;
    // (before the page's own keys: Esc closes this first, and does not bring up the keys)
    const key = (e: KeyboardEvent) => { if (e.code === 'Escape') { e.stopPropagation(); setOpen(false); } };
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerdown', away, true);
    return () => { window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', away, true); };
  }, [open, hidden]);
  const done = (e: MouseEvent<HTMLButtonElement>, act: () => void) => { act(); e.currentTarget.blur(); };
  const row = { display: 'flex', flexWrap: 'wrap', gap: 6, margin: '4px 0 12px' } as const;
  return <div ref={box} style={{ position: 'absolute', insetInlineEnd: 16, top: 16, zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
    <button type="button" className="cb-paper cb-button" aria-label={say(UI.settings, lang)} title={say(UI.settings, lang)} aria-expanded={open} onClick={(e) => done(e, () => setOpen(!open))}
      style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, padding: 0 }}>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="7" />
        <path strokeWidth="3.4" d="M12 5V1.8M12 19v3.2M5 12H1.8M19 12h3.2M7.05 7.05 4.8 4.8M16.95 16.95l2.25 2.25M7.05 16.95 4.8 19.2M16.95 7.05l2.25-2.25" />
      </svg>
    </button>
    {open && <div role="group" aria-label={say(UI.settings, lang)} className="cb-paper" style={{ width: 232, padding: '12px 14px 14px', maxHeight: 'calc(100dvh - 80px)', overflowY: 'auto' }}>
      <div>{say(UI.language, lang)}</div>
      <div role="group" aria-label={say(UI.language, lang)} style={row}>
        {LANGS.map(({ id }) => <button key={id} type="button" className="cb-choice" aria-pressed={id === lang} onClick={(e) => done(e, () => setLang(id))}>{id.toUpperCase()}</button>)}
      </div>
      <div>{say(UI.theme, lang)}</div>
      <div role="group" aria-label={say(UI.theme, lang)} style={row}>
        {THEMES.map((id) => <button key={id} type="button" className="cb-choice" aria-pressed={id === theme} onClick={(e) => done(e, () => onTheme(id))}>{say(UI[id], lang)}</button>)}
      </div>
      <div>{say(UI.graphics, lang)}</div>
      <div role="group" aria-label={say(UI.graphics, lang)} style={{ ...row, flexWrap: 'wrap' }}>
        {LEVELS.map((id) => <button key={id} type="button" className="cb-choice" style={{ flex: 1, paddingInline: 4 }} aria-pressed={id === level} onClick={(e) => done(e, () => { if (id !== level) onLevel(id); })}>{say(UI[id], lang)}</button>)}
      </div>
      <VoicePicker onChoose={onVoice} />
      <label style={{ ...row, alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
        {say(UI.fountainSound, lang)}
        <input type="checkbox" checked={waterSound} onChange={(e) => onWaterSound(e.target.checked)}
          style={{ margin: 0, width: 18, height: 18, accentColor: 'currentColor', cursor: 'pointer' }} />
      </label>
      <button type="button" className="cb-choice" style={{ display: 'flex', justifyContent: 'space-between', width: '100%', padding: '5px 10px' }} onClick={(e) => done(e, () => { setOpen(false); onKeys(); })}>
        <span>{say(UI.keys, lang)}</span><b>K</b>
      </button>
      <a href={`/catalog?lang=${lang}`} target="_blank" rel="noreferrer" style={{ display: 'block', marginTop: 12, color: 'inherit' }}>
        {{ pt: 'Catálogo da biblioteca', en: 'Library catalogue', ru: 'Каталог библиотеки', he: 'קטלוג הספרייה', ar: 'فهرس المكتبة' }[lang]} ↗
      </a>
    </div>}
  </div>;
}
