import { memo } from 'react';
import { displayYear, type Lang } from '@/i18n/languages';
import type { Trust } from '../../cities/places';
import type { Bygone } from '../../lib/town/markers';
import { UI, placeText, say } from '../../lib/texts';
import { SURENESS } from '../Panel';

/** The plate over a place; where it is and how clearly it is seen is set from outside, picture by picture. */
export const Name = memo(function Name({
  id,
  its,
  trust,
  lang,
  signs,
  onOpen,
  approximate,
  needsModel,
  bygone,
}: {
  approximate?: boolean;
  needsModel?: boolean;
  bygone?: Bygone;
  id: string;
  its?: import('../../src/i18n/languages.ts').Localized;
  trust: Trust;
  lang: Lang;
  signs: { current: Map<string, HTMLButtonElement> };
  onOpen: { current: (id: string) => void };
}) {
  const name = say(its ?? placeText(id).name, lang);
  const years = bygone && `${displayYear(bygone.from, lang)}–${displayYear(bygone.to, lang)}`;
  const status = [
    approximate && say(UI.approximateSite, lang),
    years && say(UI.bygone, lang, { years }),
    needsModel && say(UI.needsModel, lang),
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <button
      type="button"
      className="cb-sign"
      data-approx={approximate || undefined}
      data-missing={needsModel || undefined}
      aria-label={[say(UI.about, lang, { name }), status].filter(Boolean).join(' · ')}
      ref={(node) => {
        if (node) signs.current.set(id, node);
        else signs.current.delete(id);
      }}
      onClick={(e) => {
        onOpen.current(id);
        e.currentTarget.blur();
      }}
      style={{ visibility: 'hidden' }}
    >
      <span
        className="cb-paper cb-name"
        style={{
          display: 'block',
          padding: '4px 11px',
          fontSize: 15,
          borderBottom: `3px solid ${SURENESS[trust]}`,
          whiteSpace: 'nowrap',
        }}
      >
        {approximate && '≈ '}
        {name}
        {status && <small style={{ display: 'block', fontSize: 12 }}>{status}</small>}
      </span>
      <span className="cb-stem" />
      <span className="cb-dot" style={{ borderColor: SURENESS[trust] }} />
    </button>
  );
});
