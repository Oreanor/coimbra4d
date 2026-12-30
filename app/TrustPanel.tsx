'use client';

import type { Lang } from '@/i18n/messages';
import { CARD, EVIDENCE, RELIABILITY, UI, say } from '../lib/texts';
import { grade, LEVELS, TRUST_COLOURS, type HouseEvidence, type TrustCounts } from '../lib/town/trust';
import { evidenceLink } from '../cities/evidence';
import { displayYear, localeOf } from '../src/i18n/languages';
import { Panel } from './Panel';

export default function TrustPanel({ counts, year, house, period, lang, onClose }: {
  counts: TrustCounts; year: number; house: HouseEvidence | null; period: string; lang: Lang; onClose: () => void;
}) {
  const selected = house?.location;
  const numbers = new Intl.NumberFormat(localeOf(lang));
  return <Panel of={`trust-${year}-${selected ?? ''}`} name={say(UI.reliability, lang)} lang={lang} onClose={onClose}
    under={`${say(RELIABILITY.houses, lang)} · ${displayYear(year, lang)}`} style={{ width: 'min(330px, 100%)', flexShrink: 0, maxHeight: '55%' }}>
    {selected && <div role="status" style={{ borderInlineStart: `4px solid ${TRUST_COLOURS[grade[selected]]}`, paddingInlineStart: 9, marginBottom: 8, fontSize: 14 }}>
      {say(EVIDENCE[selected], lang)}
      {house?.objectId && <div><a href={evidenceLink(period, 'house', house.objectId, lang)} target="_blank" rel="noreferrer">
        {say(CARD.sources, lang)} · <bdi dir="ltr">{house.objectId}</bdi>
      </a></div>}
    </div>}
    {LEVELS.map(level => <div key={level} className="cb-row" style={{ cursor: 'default', padding: '2px 0', fontWeight: selected && grade[selected] === level ? 600 : undefined }}>
      <span aria-hidden="true" style={{ width: 15, height: 15, borderRadius: 4, background: TRUST_COLOURS[level] }} />
      <span style={{ flex: 1 }}>{say(RELIABILITY[level], lang)}</span>
      <b style={{ fontVariantNumeric: 'tabular-nums' }}>{numbers.format(counts[level])}</b>
    </div>)}
    {!selected && <div style={{ fontSize: 13, marginTop: 8, opacity: 0.85 }}>{say(RELIABILITY.note, lang)}</div>}
  </Panel>;
}
