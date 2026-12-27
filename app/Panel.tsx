'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Lang } from '@/i18n/messages';
import { UI, say } from '../lib/texts';
import { ReadAloud } from './Narration';

// One look for everything that lies over the picture: the same paper, corners, type and distances. In a panel the name and the cross stay where they are,
// and only what is under them scrolls. (The game's own styles are for header, h1 and p: none of them here.)

/** the colours of what is well known, restored and guessed */
export const SURENESS = { known: 'var(--cb-known)', restored: 'var(--cb-restored)', guess: 'var(--cb-guess)' };

export const PANEL_STYLE = `
  .cb-root { color-scheme: light; --cb-paper: rgba(255, 252, 244, 0.95); --cb-solid: rgb(255, 252, 244); --cb-ink: rgb(52, 47, 40); --cb-rule: rgba(96, 74, 40, 0.16); --cb-thumb: rgba(96, 74, 40, 0.35); --cb-line: rgba(52, 47, 40, 0.3); --cb-off: rgb(196, 191, 181);
    --cb-accent: rgb(166, 112, 34); --cb-hover: rgba(166, 112, 34, 0.14); --cb-raised: rgb(255, 246, 222); --cb-lit: rgb(255, 250, 226); --cb-ground: rgb(233, 226, 208); --cb-known: rgb(66, 110, 72); --cb-restored: rgb(166, 112, 34); --cb-guess: rgb(160, 70, 58); }
  .cb-root[data-theme='dark'] { color-scheme: dark; --cb-paper: rgba(36, 32, 27, 0.94); --cb-solid: rgb(36, 32, 27); --cb-ink: rgb(238, 230, 214); --cb-rule: rgba(238, 220, 184, 0.18); --cb-thumb: rgba(238, 220, 184, 0.35); --cb-line: rgba(238, 230, 214, 0.32); --cb-off: rgb(98, 92, 82);
    --cb-accent: rgb(224, 164, 78); --cb-hover: rgba(224, 164, 78, 0.18); --cb-raised: rgb(58, 50, 39); --cb-lit: rgb(84, 66, 36); --cb-ground: rgb(36, 32, 27); --cb-known: rgb(126, 184, 134); --cb-restored: rgb(224, 164, 78); --cb-guess: rgb(228, 132, 116); }
  .cb-paper { box-sizing: border-box; border: 0; border-radius: 12px; background: var(--cb-paper); color: var(--cb-ink); font: 14px/1.5 Georgia, serif; box-shadow: 0 0 0 1px var(--cb-rule), 0 6px 22px rgba(38, 30, 18, 0.2); }
  .cb-panel { display: flex; flex-direction: column; flex: 0 1 auto; width: 380px; min-height: 0; overflow: hidden; font-size: 15px; user-select: text; pointer-events: auto; }
  .cb-panel-head { display: flex; align-items: flex-start; gap: 10px; flex: none; padding: 13px 12px 9px 18px; border-bottom: 1px solid var(--cb-rule); }
  .cb-panel-name { flex: 1; min-width: 0; font-size: 19px; line-height: 1.3; font-weight: 600; }
  .cb-panel-name small { display: block; margin-top: 1px; font-size: 13px; font-weight: 400; }
  .cb-panel-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 10px 18px 16px; scrollbar-width: thin; scrollbar-color: var(--cb-thumb) transparent; }
  .cb-panel-name[data-big] { font-size: 32px; line-height: 1.15; }
  .cb-panel-name[data-big] small { margin-top: 3px; font-size: 15px; }
  .cb-choice { padding: 4px 10px; border: 0; border-radius: 8px; background: var(--cb-hover); color: inherit; font: inherit; cursor: pointer; }
  .cb-choice:hover { background: var(--cb-raised); }
  .cb-choice[aria-pressed='true'] { box-shadow: inset 0 0 0 2px var(--cb-accent); }
  .cb-close { flex: none; display: grid; place-items: center; width: 28px; height: 28px; padding: 0 0 2px; border: 0; border-radius: 14px; background: none; color: inherit; font: 22px/1 Georgia, serif; cursor: pointer; }
  .cb-close:hover { background: var(--cb-hover); }
  .cb-speak, .cb-fold { padding: 0; }
  .cb-speak[aria-pressed='true'] { background: var(--cb-hover); color: var(--cb-accent); }
  .cb-speak:disabled, .cb-choice:disabled { opacity: 0.45; cursor: default; }
  .cb-row { display: flex; align-items: center; gap: 10px; padding: 4px 8px; border: 0; border-radius: 8px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
  button.cb-row:hover { background: var(--cb-hover); }
  .cb-button { padding: 7px 14px; cursor: pointer; }
  .cb-button[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--cb-accent); }
  .cb-button:hover { background: var(--cb-raised); }
  .cb-paper:focus-visible, .cb-close:focus-visible, .cb-panel button:focus-visible, .cb-paper button:focus-visible { outline: 2px solid var(--cb-accent); outline-offset: 2px; }`;

export function Close({ lang, onClose, autoFocus }: { lang: Lang; onClose: () => void; autoFocus?: boolean }) {
  return <button type="button" className="cb-close" autoFocus={autoFocus} aria-label={say(UI.close, lang)} onClick={onClose}>×</button>;
}

/** `of`: what it tells of: with another it begins at its top again. `big`: the name of the whole picture. Without a text there is only the name. */
export function Panel({ of, name, under, underColor, level = 2, big, lang, story, onFold, onClose, style, children }: { of: string; name: string; under?: string; underColor?: string; level?: number; big?: boolean; lang: Lang; story?: string; onFold?: () => void; onClose?: () => void; style?: CSSProperties; children?: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  const foldLabel = say(children ? UI.fold : UI.unfold, lang);
  useEffect(() => { if (body.current) body.current.scrollTop = 0; }, [of]);
  // (the wheel over the name scrolls the text too, and never moves the eye behind the panel)
  return <aside className="cb-paper cb-panel" style={style} onWheel={(e) => { const el = body.current; if (!el || el.contains(e.target as Node)) return; el.scrollTop += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * el.clientHeight : e.deltaY; }}>
    <div className="cb-panel-head" style={children ? undefined : { borderBottom: 0 }}>
      <div role="heading" aria-level={level} className="cb-panel-name" data-big={big || undefined}>{name}{under && <small style={{ color: underColor }}>{under}</small>}</div>
      {story && <ReadAloud key={of} text={story} />}
      {onFold && <button type="button" className="cb-close cb-fold" aria-expanded={!!children} aria-label={foldLabel} title={foldLabel} onClick={onFold}>
        <svg aria-hidden="true" width="14" height="8" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={children ? 'M2 8l7-6 7 6' : 'M2 2l7 6 7-6'} /></svg>
      </button>}
      {onClose && <Close lang={lang} onClose={onClose} />}
    </div>
    {children && <div ref={body} className="cb-panel-body">{children}</div>}
  </aside>;
}
