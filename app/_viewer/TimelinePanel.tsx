import type { Lang } from '@/i18n/languages';
import type { Snapshot } from '../../lib/snapshots';
import { UI, say, timelineHeading } from '../../lib/texts';
import { EPOCHS, type HouseAge } from '../../lib/town/ages';
import {
  LEVELS,
  TRUST_COLOURS,
  type HouseEvidence,
  type HouseLayer,
  type TrustCounts,
} from '../../lib/town/trust';
import AgePanel from '../AgePanel';
import TrustPanel from '../TrustPanel';
import { Panel } from '../Panel';
import { YearNav, label } from './YearNav';

type Props = {
  snapshot: Snapshot;
  lang: Lang;
  detail: boolean;
  markersShown: boolean;
  toggleMarkers: () => void;
  point: number;
  making: number | null;
  missed: number | null;
  choosePoint: (index: number) => void;
  lost: boolean;
  layer: HouseLayer;
  counts: number[] | null;
  trustCounts: TrustCounts | null;
  house: HouseAge | HouseEvidence | null;
  showHouses: (layer: HouseLayer) => void;
};

export function TimelinePanel({
  snapshot,
  lang,
  detail,
  markersShown,
  toggleMarkers,
  point,
  making,
  missed,
  choosePoint,
  lost,
  layer,
  counts,
  trustCounts,
  house,
  showHouses,
}: Props) {
  const ages = layer === 'trust' ? null : layer;
  const [place, time] = timelineHeading(snapshot.id, snapshot.year, lang);
  const requested = making ?? missed;
  return (
    <div
      className="cb-timeline"
      data-detail={detail || undefined}
      style={{
        position: 'absolute',
        left: 16,
        top: 16,
        bottom: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          flex: '1 1 0',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 10,
        }}
      >
        <Panel
          of={snapshot.id}
          name={place}
          under={time}
          big
          level={1}
          lang={lang}
          style={{ width: 'fit-content', flexShrink: 0 }}
        />
        {ages && counts && (
          <AgePanel
            counts={counts}
            shown={ages}
            house={house && 'age' in house ? house : null}
            lang={lang}
            onShow={showHouses}
            onClose={() => showHouses(null)}
          />
        )}
        {layer === 'trust' && trustCounts && (
          <TrustPanel
            counts={trustCounts}
            year={snapshot.year}
            period={snapshot.id}
            house={house && 'location' in house ? house : null}
            lang={lang}
            onClose={() => showHouses(null)}
          />
        )}
        {lost && (
          <div role="status" className="cb-paper cb-come" style={{ flex: 'none', padding: '7px 14px' }}>
            {say(UI.lost, lang)}
          </div>
        )}
      </div>
      <div className="cb-tools" style={detail ? { marginRight: 0 } : undefined}>
        {trustCounts && (
          <button
            type="button"
            className="cb-paper cb-button"
            aria-pressed={layer === 'trust'}
            onClick={(e) => {
              showHouses(layer === 'trust' ? null : 'trust');
              e.currentTarget.blur();
            }}
          >
            <span aria-hidden="true" style={{ display: 'inline-flex', gap: 3, marginRight: 7 }}>
              {LEVELS.map((level) => (
                <span
                  key={level}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: TRUST_COLOURS[level],
                  }}
                />
              ))}
            </span>
            {say(UI.reliability, lang)}
          </button>
        )}
        {counts && (
          <button
            type="button"
            className="cb-paper cb-button"
            aria-pressed={!!ages}
            onClick={(e) => {
              showHouses(ages ? null : EPOCHS.map(() => true));
              e.currentTarget.blur();
            }}
          >
            {say(UI.ages, lang)}
          </button>
        )}
        <button type="button" className="cb-paper cb-button" onClick={toggleMarkers}>
          {say(markersShown ? UI.hideMarkers : UI.showMarkers, lang)}
        </button>
        {requested != null && (
          <div role="status" className="cb-paper cb-come" style={{ marginLeft: 'auto', padding: '7px 14px' }}>
            {say(making != null ? UI.making : UI.missed, lang, {
              year: label(requested, lang),
            })}
          </div>
        )}
      </div>
      <YearNav point={point} lang={lang} making={making} choosePoint={choosePoint} />
    </div>
  );
}
