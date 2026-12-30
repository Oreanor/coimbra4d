'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Lang } from '@/i18n/messages';
import { UI, say } from '../lib/texts';
import { ReadAloud } from './Narration';

// One look for everything that lies over the picture: the same paper, corners, type and distances. In a panel the name and the cross stay where they are,
// and only what is under them scrolls. (The game's own styles are for header, h1 and p: none of them here.)

/** the colours of what is well known, restored and guessed */
export const SURENESS = { known: 'var(--cb-known)', restored: 'var(--cb-restored)', guess: 'var(--cb-guess)' };


export function Close({ lang, onClose, autoFocus }: { lang: Lang; onClose: () => void; autoFocus?: boolean }) {
  return <button type="button" className="cb-close" autoFocus={autoFocus} aria-label={say(UI.close, lang)} onClick={onClose}>×</button>;
}

/** `of`: what it tells of: with another it begins at its top again. `big`: the name of the whole picture. Without a text there is only the name. */
export function Panel({ of, name, under, underColor, level = 2, big, lang, story, onClose, style, children }: { of: string; name: string; under?: string; underColor?: string; level?: number; big?: boolean; lang: Lang; story?: string; onClose?: () => void; style?: CSSProperties; children?: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { if (body.current) body.current.scrollTop = 0; }, [of]);
  // (the wheel over the name scrolls the text too, and never moves the eye behind the panel)
  return <aside className="cb-paper cb-panel" style={style} onWheel={(e) => { const el = body.current; if (!el || el.contains(e.target as Node)) return; el.scrollTop += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * el.clientHeight : e.deltaY; }}>
    <div className="cb-panel-head" style={children ? undefined : { borderBottom: 0 }}>
      <div role="heading" aria-level={level} className="cb-panel-name" data-big={big || undefined}>{name}{under && <small style={{ color: underColor }}>{under}</small>}</div>
      {story && <ReadAloud key={of} text={story} />}
      {onClose && <Close lang={lang} onClose={onClose} />}
    </div>
    {children && <div ref={body} className="cb-panel-body">{children}</div>}
  </aside>;
}
