import { displayYear, type Lang } from '@/i18n/languages';
import { CITY } from '../../cities/active';
import { isPresent } from '../../lib/navigation';
import { SNAPSHOTS } from '../../lib/snapshots';
import { UI, say, yearText } from '../../lib/texts';

export function label(i: number, lang: Lang) {
  return isPresent(CITY, SNAPSHOTS[i].id) ? say(UI.now, lang) : displayYear(SNAPSHOTS[i].year, lang);
}

export function YearNav({
  point,
  making,
  lang,
  choosePoint,
}: {
  point: number;
  making: number | null;
  lang: Lang;
  choosePoint: (index: number) => void;
}) {
  return (
    <nav
      className="cb-paper"
      aria-label={say(UI.years, lang)}
      style={{ flex: 'none', padding: '8px 12px', display: 'flex', pointerEvents: 'auto' }}
    >
      {SNAPSHOTS.map((it, i) => (
        <button
          key={it.id}
          type="button"
          aria-current={i === point ? 'date' : undefined}
          title={say(yearText(it.id, it.year).name, lang)}
          onClick={(e) => {
            choosePoint(i);
            e.currentTarget.blur();
          }}
          style={{
            flex: 1,
            position: 'relative',
            border: 0,
            padding: 0,
            background: 'none',
            color: 'inherit',
            font: `${i === point ? 600 : 400} clamp(11px, 3vw, 14px)/1.2 Georgia, serif`,
            cursor: 'pointer',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              insetInlineStart: i ? 0 : '50%',
              insetInlineEnd: i < SNAPSHOTS.length - 1 ? 0 : '50%',
              top: 6,
              height: 2,
              background: 'var(--cb-line)',
            }}
          />
          <span
            aria-hidden="true"
            className={i === making ? 'cb-wait' : undefined}
            style={{
              position: 'relative',
              display: 'block',
              width: 10,
              height: 10,
              margin: '0 auto 4px',
              borderRadius: 7,
              border: '2px solid var(--cb-accent)',
              background: i === point ? 'var(--cb-accent)' : 'var(--cb-solid)',
            }}
          />
          <bdi>{label(i, lang)}</bdi>
        </button>
      ))}
    </nav>
  );
}
