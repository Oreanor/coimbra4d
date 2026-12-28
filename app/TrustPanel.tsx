'use client';

import type { Lang } from '@/i18n/messages';
import { EVIDENCE, RELIABILITY, UI, say } from '../lib/texts';
import { grade, LEVELS, TRUST_COLOURS, type Evidence, type TrustCounts } from '../lib/town/trust';
import { Panel } from './Panel';

export default function TrustPanel({ counts, year, selected, lang, onClose }: {
  counts: TrustCounts; year: number; selected: Evidence | null; lang: Lang; onClose: () => void;
}) {
  const numbers = new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : lang);
  return <Panel of={`trust-${year}-${selected ?? ''}`} name={say(UI.reliability, lang)} lang={lang} onClose={onClose}
    under={`${say(RELIABILITY.houses, lang)} · ${year}`} style={{ width: 'min(330px, 100%)', flexShrink: 0, maxHeight: '55%' }}>
    {selected && <div role="status" style={{ borderLeft: `4px solid ${TRUST_COLOURS[grade[selected]]}`, paddingLeft: 9, marginBottom: 8, fontSize: 14 }}>
      {say(EVIDENCE[selected], lang)}
    </div>}
    {LEVELS.map(level => <div key={level} className="cb-row" style={{ cursor: 'default', padding: '2px 0', fontWeight: selected && grade[selected] === level ? 600 : undefined }}>
      <span aria-hidden="true" style={{ width: 15, height: 15, borderRadius: 4, background: TRUST_COLOURS[level] }} />
      <span style={{ flex: 1 }}>{say(RELIABILITY[level], lang)}</span>
      <b style={{ fontVariantNumeric: 'tabular-nums' }}>{numbers.format(counts[level])}</b>
    </div>)}
    {!selected && <div style={{ fontSize: 13, marginTop: 8, opacity: 0.85 }}>{say(RELIABILITY.note, lang)}</div>}
  </Panel>;
}
