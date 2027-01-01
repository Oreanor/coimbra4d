'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import type { Lang } from '@/i18n/messages';
import { displayYear } from '@/i18n/languages';
import { CARD, UI, say } from '../lib/texts';
import { Panel, SURENESS } from './Panel';
import { tellIn, type Card, type Fact, type Moment, type Sure, type Text } from '../lib/town/cards';

// The story of a place, told as of the year one stands in (lib/town/cards.ts): what has been by then, whose it is, what is still to come.

const SURE_COLOR: Record<Sure, string> = { document: SURENESS.known, scholar: SURENESS.restored, press: SURENESS.restored, legend: SURENESS.guess, guess: SURENESS.guess };
const bare = { border: 0, background: 'none', color: 'inherit', padding: 0, cursor: 'pointer' } as const;
const yearOf = (year: number, lang: Lang) => year < 0 ? say(CARD.bc, lang, { year: -year }) : displayYear(year, lang);
const when = (m: { year: number; until?: number; about?: boolean }, lang: Lang) => `${m.about ? `${say(CARD.about, lang)} ` : ''}${yearOf(m.year, lang)}${m.until ? `–${yearOf(m.until, lang)}` : ''}`;

// Dated descriptions for estates with no documented period of prosperity.
const estateView: Record<string, number> = {
  'quinta-da-boavista': 1850, 'quinta-da-conraria': 1935, 'quinta-da-copeira': 1650,
  'quinta-do-loreto': 1750, 'quinta-do-seminario-sao-martinho': 1763,
};

export default function PlaceCard({ card, own, needsModel, year, now, lang, onClose, style }: { card: Card; /** what is told of the very building that was touched, if the card is of several */ own?: { name: Text; about: Text; today: Text }; needsModel: boolean; year: number; now: boolean; lang: Lang; onClose: () => void; style?: CSSProperties }) {
  const [whole, setWhole] = useState(false), told = tellIn(card, year), head = { fontWeight: 600, margin: '14px 0 4px' } as const;
  useEffect(() => setWhole(false), [card.id]);
  const sign = (f: Fact) => <span title={`${say(CARD.sure[f.sure], lang)}: ${f.src.map((id) => card.sources.find((s) => s.id === id)?.title ?? id).join('; ')}`} style={{ display: 'inline-block', width: 8, height: 8, marginLeft: 6, borderRadius: 4, background: SURE_COLOR[f.sure] }} />;
  const line = (m: Moment, i: number) => <li key={i} style={{ margin: '0 0 7px' }}><b>{when(m, lang)}</b> {say(m.text, lang)}{sign(m)}
    {(m.patron || m.master) && <div style={{ fontSize: 13, opacity: 0.75 }}>{[m.patron && say(CARD.patron, lang, { who: m.patron }), m.master && say(CARD.master, lang, { who: m.master })].filter(Boolean).join(' · ')}</div>}</li>;
  const list = { margin: 0, padding: 0, listStyle: 'none' } as const;
  const estate = card.kind === 'quinta' || card.id.startsWith('quinta-');
  const earlier = estate && !card.best && card.life.find((m) => m.year === estateView[card.id]);
  const comparison = <>
      {earlier && <ul style={{ ...list, marginTop: 14 }}>{line(earlier, 0)}</ul>}
      {card.best && <><div style={head}>{say(card.best.from === card.best.to ? CARD.bestYear : CARD.best, lang, { from: card.best.from, to: card.best.to })}</div><div>{say(card.best.text, lang)}{sign(card.best)}</div></>}
      <div style={head}>{say(UI.today, lang)}</div><div>{say(card.today.text, lang)}{sign(card.today)}</div>
  </>;
  return <Panel of={card.id} name={say(card.name, lang)} lang={lang} onClose={onClose} style={style} underColor={told.state === 'stands' ? SURE_COLOR.document : SURE_COLOR.guess}
    story={say(card.told, lang)}
    under={say(CARD.state[now && told.state === 'stands' ? card.stands === 'gone' ? 'gone' : card.stands : told.state], lang)}>
      {card.atSure === 'about' && <div>≈ {say(UI.approximateSite, lang)}</div>}
      {needsModel && told.state === 'stands' && <div>◇ {say(UI.needsModel, lang)}</div>}
      {own && <><div style={{ ...head, marginTop: 0 }}>{say(own.name, lang)}</div><div>{say(own.about, lang)}</div><div style={{ margin: '8px 0 16px' }}><b>{say(UI.today, lang)}.</b> {say(own.today, lang)}</div></>}
      <div>{say(card.short, lang)}</div>
      {estate && comparison}
      {!now && told.state === 'stands' && told.owner && <div style={{ marginTop: 10 }}><b>{say(CARD.owner, lang, { year })}.</b> {say(told.owner.who, lang)}{sign(told.owner)}</div>}
      {!!told.been.length && <><div style={head}>{say(now ? CARD.been : CARD.beenBy, lang, { year })}</div><ul style={list}>{told.been.map(line)}</ul></>}
      {!!told.ahead.length && <><div style={head}>{say(CARD.ahead, lang)}</div><ul style={{ ...list, opacity: 0.75 }}>{told.ahead.map(line)}</ul></>}
      {!estate && comparison}
      {!whole ? <button type="button" onClick={() => setWhole(true)} style={{ ...bare, marginTop: 14, font: 'inherit', borderBottom: '2px solid var(--cb-accent)' }}>{say(CARD.more, lang)}</button> : <>
        {!!card.tales?.length && <><div style={head}>{say(CARD.tales, lang)}</div>{card.tales.map((t, i) => <p key={i} style={{ margin: '0 0 7px' }}>{say(t.text, lang)}{sign(t)}</p>)}</>}
        {!!card.owners.length && <><div style={head}>{say(CARD.owners, lang)}</div><ul style={list}>{card.owners.map((o, i) => <li key={i} style={{ margin: '0 0 7px' }}><b>{o.from === undefined && o.to === undefined ? say(CARD.unknown, lang) : `${o.about ? `${say(CARD.about, lang)} ` : ''}${o.from ?? '?'}–${o.to ?? ''}`}</b> {say(o.who, lang)}{o.how ? `. ${say(o.how, lang)}` : ''}{sign(o)}</li>)}</ul></>}
        <div style={head}>{say(CARD.told, lang)}</div><div>{say(card.told, lang)}</div>
        <div style={head}>{say(CARD.sources, lang)}</div><ul style={{ ...list, fontSize: 13 }}>{card.sources.map((s) => <li key={s.id} style={{ margin: '0 0 5px' }}>{[s.author, s.title, s.year].filter(Boolean).join(', ')}{s.url && <> <a href={s.url} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>↗</a></>}</li>)}</ul>
      </>}
  </Panel>;
}
