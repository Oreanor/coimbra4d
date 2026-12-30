import { datedCaption, type Lang } from '@/i18n/languages';
import { CITY } from '../../cities/active';
import { isPresent } from '../../lib/navigation';
import type { Snapshot } from '../../lib/snapshots';
import { TRUST, UI, placeText, say, yearText } from '../../lib/texts';
import { PLACES_TEXT } from '#city-texts';
import PlaceCard from '../PlaceCard';
import { Panel, SURENESS } from '../Panel';
import type { Named } from './names';
import type { Story } from './useStories';

const third = { width: '100%', maxHeight: '100%' } as const;

export function StoryPanel({
  story,
  snapshot,
  names,
  lang,
  drop,
}: {
  story: NonNullable<Story>;
  snapshot: Snapshot;
  names: Named[];
  lang: Lang;
  drop: () => void;
}) {
  const town = yearText(snapshot.id, snapshot.year);
  const record = story !== 'year' && 'card' in story ? story : null;
  const open = story !== 'year' && 'place' in story ? story.place : null;
  const about = open && placeText(open.id, snapshot.id);
  return (
    <div className="cb-story">
      {story === 'year' && (
        <Panel
          of={snapshot.id}
          name={datedCaption(say(town.name, lang), snapshot.year, lang)}
          under={datedCaption(say(town.story.when, lang), snapshot.year, lang)}
          lang={lang}
          onClose={drop}
          style={third}
          story={`${say(town.name, lang)}. ${say(town.story.text, lang)} ${say(UI.certain, lang)}. ${say(town.note, lang)}`}
        >
          <div key={snapshot.id} className="cb-come">
            {say(town.story.text, lang)}
            <div style={{ marginTop: 10, fontSize: 13, opacity: 0.8 }}>
              <b>{say(UI.certain, lang)}.</b> {say(town.note, lang)}
            </div>
          </div>
        </Panel>
      )}
      {record && (
        <PlaceCard
          card={record.card}
          own={record.card.group ? PLACES_TEXT[record.of] : undefined}
          needsModel={names.some((it) => it.id === record.card.id && it.needsModel && !it.gone)}
          year={snapshot.year}
          now={isPresent(CITY, snapshot.id)}
          lang={lang}
          onClose={drop}
          style={third}
        />
      )}
      {open && about && (
        <Panel
          of={open.id}
          name={say(about.name, lang)}
          under={say(TRUST[open.trust], lang)}
          underColor={SURENESS[open.trust]}
          lang={lang}
          onClose={drop}
          style={third}
          story={`${say(about.name, lang)}. ${say(about.about, lang)} ${say(UI.today, lang)}. ${say(about.today, lang)}`}
        >
          <div>{say(about.about, lang)}</div>
          <div style={{ marginTop: 10 }}>
            <b>{say(UI.today, lang)}.</b> {say(about.today, lang)}
          </div>
          <div style={{ marginTop: 10 }}>
            <b>{say(UI.source, lang)}.</b>{' '}
            {open.source.url ? (
              <a href={open.source.url} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>
                {open.source.text}
              </a>
            ) : (
              open.source.text
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}
