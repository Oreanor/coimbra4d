'use client';

import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import { asset } from '@/config/basePath';
import type { Lang } from '@/i18n/messages';
import type { Sheet } from '../lib/snapshots';
import { UI, say, sheetText } from '../lib/texts';
import { Close } from './Panel';

// The map a snapshot stands on: small in the corner, and by a click as large as the window, to be looked at closely.

const MOST = 8;

export function MapSheet({ sheet, lang, hidden }: { sheet: Sheet; lang: Lang; hidden?: boolean }) {
  const dialog = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false), [view, setView] = useState({ x: 0, y: 0, by: 1 });
  const frame = useRef<HTMLDivElement>(null), small = useRef<HTMLButtonElement>(null), text = sheetText(sheet.id), src = asset(sheet.src);
  const close = () => { setOpen(false); small.current?.focus(); };

  useEffect(() => {
    if (!open || hidden) return;
    // (before the page's own keys: nobody walks behind an open map)
    const key = (e: KeyboardEvent) => {
      if (e.code === 'KeyH') return;
      if (e.code === 'Escape') close();
      // The close button is the only focusable control in this modal.
      if (e.code === 'Tab') dialog.current?.querySelector('button')?.focus();
      if (e.code !== 'Enter' && e.code !== 'Space') { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [open, hidden]);

  /** The point under the hand stays where it is. */
  const zoom = (e: WheelEvent) => {
    const box = frame.current!.getBoundingClientRect(), px = e.clientX - box.left - box.width / 2, py = e.clientY - box.top - box.height / 2;
    setView((v) => {
      const by = Math.min(MOST, Math.max(1, v.by * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 16 : 1) * 0.0016))), k = by / v.by;
      return by === 1 ? { x: 0, y: 0, by } : { x: px - (px - v.x) * k, y: py - (py - v.y) * k, by };
    });
  };
  const drag = (e: PointerEvent) => { if (e.buttons & 1) setView((v) => v.by > 1 ? { ...v, x: v.x + e.movementX, y: v.y + e.movementY } : v); };

  return <>
    <button ref={small} type="button" className="cb-paper cb-sheet" aria-label={`${say(UI.enlarge, lang)}: ${say(text.name, lang)}`} onClick={() => { setView({ x: 0, y: 0, by: 1 }); setOpen(true); }}
      style={{ visibility: hidden ? 'hidden' : undefined, position: 'absolute', right: 16, padding: 6, textAlign: 'left', cursor: 'zoom-in' }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- one still picture of our own, enlarged from the same file */}
      <img src={src} alt="" width={sheet.width} height={sheet.height} style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 6 }} />
      <span style={{ display: 'block', padding: '5px 4px 1px', fontSize: 13, lineHeight: 1.35 }}>{say(text.name, lang)}<span style={{ display: 'block', fontSize: 11, opacity: 0.7 }}>© OpenStreetMap</span></span>
    </button>
    {open && <div ref={dialog} role="dialog" aria-modal="true" aria-label={say(text.name, lang)} onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      style={{ position: 'absolute', inset: 0, zIndex: 5, display: 'grid', gridTemplateRows: 'minmax(0, 1fr) auto', gap: 12, padding: 24, background: 'rgba(38, 32, 25, 0.82)' }}>
      <div ref={frame} onWheel={zoom} onPointerMove={drag} onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        style={{ overflow: 'hidden', display: 'grid', placeItems: 'center', cursor: view.by > 1 ? 'grab' : 'zoom-in', touchAction: 'none' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
        <img src={src} alt={say(text.name, lang)} draggable={false} width={sheet.width} height={sheet.height}
          style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%', minHeight: 0, transform: `translate(${view.x}px, ${view.y}px) scale(${view.by})`, borderRadius: 4 }} />
      </div>
      <div className="cb-paper" style={{ justifySelf: 'center', maxWidth: 860, padding: '10px 18px', fontSize: 15 }}>
        <b>{say(text.name, lang)}.</b> {say(text.made, lang)}
        <div style={{ marginTop: 6, fontSize: 12, opacity: 0.75 }}>{say(UI.credits, lang)}</div>
      </div>
      <div className="cb-paper" style={{ position: 'absolute', right: 20, top: 20, padding: 6 }}><Close lang={lang} onClose={close} autoFocus /></div>
    </div>}
  </>;
}
