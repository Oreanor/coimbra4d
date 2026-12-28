'use client';

import { useEffect, useRef, useState } from 'react';
import { asset } from '@/config/basePath';
import type { Lang } from '@/i18n/messages';
import { clockAt, roll } from '../lib/summerClock';
import { UI, say } from '../lib/texts';

// The dial that comes up when T moves the hour: the hands go the same short way as the light, and the time under them is the one now shown.

/** how long the hands take to the new hour, ms */
export const HOUR_FACE_MS = 1000;

export default function ClockFace({ year, from, to, leaving, lang }: { year: number; from: number; to: number; leaving?: boolean; lang: Lang }) {
  const [hour, setHour] = useState(from);
  const shown = useRef(from);
  useEffect(() => {
    const origin = shown.current, start = performance.now();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const step = (now: number) => {
      const k = calm ? 1 : Math.min(1, (now - start) / HOUR_FACE_MS);
      const next = k >= 1 || origin === to ? to : roll(origin, to, k);
      shown.current = next;
      setHour(next);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to]);

  // The fragment IDs pick out the upright hands inside the SVG's 10:08 preview.
  // Keep the dial, hands and cap in the same 512-unit coordinate system.
  const dial = asset(`/clocks/${year}.svg`);
  return <div className="cb-clock" data-out={leaving || undefined} role="status" aria-live="polite" aria-label={say(UI.hourFace, lang, { hour: clockAt(to) })}>
    <svg key={year} viewBox="0 0 512 512" width="96" height="96" aria-hidden="true">
      <use href={`${dial}#face`} />
      <use href={`${dial}#hour`} transform={`rotate(${(hour % 12) * 30} 256 256)`} />
      <use href={`${dial}#minute`} transform={`rotate(${(hour % 1) * 360} 256 256)`} />
      <use href={`${dial}#cap`} />
    </svg>
    <div className="cb-clock-time">{clockAt(hour)}</div>
  </div>;
}
