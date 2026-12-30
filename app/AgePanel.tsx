'use client';

import type { Lang } from '@/i18n/messages';
import { localeOf } from '../src/i18n/languages';
import { AGES, UI, say } from '../lib/texts';
import { EPOCHS, UNDATED, epochOf, type HouseAge } from '../lib/town/ages';
import { Panel } from './Panel';

// The houses by their age: a colour to each epoch, every one of them to be left out or looked at alone, and the years of the house that was touched.
// The colours are on the houses themselves (lib/town/ages.ts).

const number = (n: number, lang: Lang) => n.toLocaleString(localeOf(lang));
const nameOf = (i: number, lang: Lang) => i === 0 ? say(AGES.until, lang, { to: String(EPOCHS[0].to) }) : i === EPOCHS.length - 1 ? say(AGES.after, lang, { from: String(EPOCHS[i - 1].to + 1) }) : `${EPOCHS[i - 1].to + 1}–${EPOCHS[i].to}`;
/** Touched while all are shown: this one alone; else it comes or goes, and with the last one gone all are there again. */
export const touched = (shown: readonly boolean[], i: number) => {
  if (shown.every(Boolean)) return shown.map((_, k) => k === i);
  const next = shown.map((on, k) => k === i ? !on : on);
  return next.some(Boolean) ? next : next.map(() => true);
};

function House({ house: { built, age: [from, to, grade, over] }, lang }: { house: HouseAge; lang: Lang }) {
  const span = from == null ? say(AGES.until, lang, { to: String(to) }) : from === to ? String(to) : `${from}–${to}`;
  return <div role="status" style={{ display: 'flex', gap: 10, marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--cb-rule)' }}>
    <span aria-hidden="true" style={{ flex: 'none', width: 16, height: 16, marginTop: 3, borderRadius: 4, background: EPOCHS[epochOf(built)].colour }} />
    <div>
      <b>{say(AGES.house, lang)}: {span}</b>{from !== to && <>. {say(AGES.likely, lang, { year: String(built) })}</>}.
      <div>{say(AGES.grades[grade], lang)}</div>
      {over && <div>{say(AGES.over, lang, { from: String(over[0]), to: String(over[1]) })}</div>}
    </div>
  </div>;
}

export default function AgePanel({ counts, shown, house, lang, onShow, onClose }: { counts: readonly number[]; shown: readonly boolean[]; house: HouseAge | null; lang: Lang; onShow: (shown: boolean[]) => void; onClose: () => void }) {
  return <Panel of="ages" name={say(UI.ages, lang)} lang={lang} onClose={onClose}>
    <div role="group" aria-label={say(UI.ages, lang)} style={{ display: 'grid', gap: 2, margin: '0 -8px' }}>
      {EPOCHS.map(({ colour }, i) => counts[i] > 0 && <button key={colour} type="button" aria-pressed={shown[i]} className="cb-row" onClick={(e) => { onShow(touched(shown, i)); e.currentTarget.blur(); }}>
        <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 4, background: shown[i] ? colour : 'var(--cb-off)' }} />
        <span style={{ flex: 1, opacity: shown[i] ? 1 : 0.55 }}>{nameOf(i, lang)}</span>
        <span style={{ opacity: shown[i] ? 0.75 : 0.45 }}>{number(counts[i], lang)}</span>
      </button>)}
      {counts[UNDATED - 1] > 0 && <div className="cb-row" style={{ cursor: 'default', opacity: 0.75 }}>
        <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 4, background: 'var(--cb-off)' }} />
        <span style={{ flex: 1 }}>{say(AGES.undated, lang)}</span><span>{number(counts[UNDATED - 1], lang)}</span>
      </div>}
    </div>
    {house && <House house={house} lang={lang} />}
    <div style={{ marginTop: 12, fontSize: 13, opacity: 0.8 }}>{say(AGES.note, lang)}</div>
  </Panel>;
}
