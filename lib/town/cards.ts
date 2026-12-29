// What is told of a place when it is touched, in whatever year one stands, and what a tour or a film about it can be made of:
// not one long text but facts one by one, each with its year, its people and its source (data/cards/<id>.json, a file for each place).
// The land and the houses are drawn from other files (lib/town/city.ts); a card with the id of a Site or a Monument belongs to it.

import type { Lang } from '../../src/i18n/messages.ts';

export type Text = Record<Lang, string>;
/** document: a dated text, a survey, a dig, a photograph; scholar: an author's opinion; press: a newspaper or a local writer, not checked against documents; legend: told, not proven; guess: ours */
export type Sure = 'document' | 'scholar' | 'press' | 'legend' | 'guess';
export type Fact = { sure: Sure; /** Source.id, one at least */ src: string[] };
export type What = 'founded' | 'built' | 'rebuilt' | 'added' | 'changed' | 'damaged' | 'restored' | 'moved' | 'seized' | 'sold' | 'closed' | 'fell' | 'pulled-down' | 'dug-up' | 'visit' | 'event';
/** One thing that happened to it. `year`, or `year` to `until`; `about`: near then. Before our era: below 0. */
export type Moment = Fact & {
  year: number; until?: number; about?: boolean; what: What;
  /** by whose will and money, for whom; and who drew or built it: names, in Portuguese */
  patron?: string; master?: string;
  text: Text;
};
/** Whose it was, `from` a year `to` another (none: not known when, or to this day), and how it came to them. */
export type Owner = Fact & { from?: number; to?: number; about?: boolean; who: Text; how?: Text };
export type Source = { id: string; author?: string; title: string; year?: number; /** pages or figures the facts stand on */ page?: string; url?: string; /** what of it we have read: all, the pages named, or only what another quotes */ read: 'whole' | 'pages' | 'quoted';
  /** our own copy, a path from sites/coimbra-timeline (library/keep.py makes it); if there is none, why */ file?: string; closed?: string };
export type Kind = 'palace' | 'manor' | 'quinta' | 'monastery' | 'convent' | 'college' | 'church' | 'chapel' | 'tower' | 'castle' | 'gate' | 'bridge' | 'aqueduct' | 'fountain' | 'hospital' | 'theatre' | 'market' | 'station' | 'factory' | 'villa' | 'garden' | 'square' | 'other';
export type Card = {
  id: string; kind: Kind;
  name: Text;
  /** its other and older names, in Portuguese */
  also?: string[];
  /** its middle, longitude and latitude */
  at: readonly [number, number]; atSure: 'sure' | 'about';
  /** how much of it there is today */
  stands: 'whole' | 'altered' | 'part' | 'ruin' | 'gone';
  /** the volumes and places of data/monuments.json and data/sites.json it tells of, besides those that bear its own id */
  of?: string[];
  /** it tells of several buildings at once: the words of the one that was touched (placeTexts.ts) go before the story of them all */
  group?: boolean;
  /** its first year and, if it is gone, its last */
  from: number; to?: number;
  /** two sentences: what it was, and why one should care */
  short: Text;
  life: Moment[];
  owners: Owner[];
  /** its best years: who lived there, what was in it and round it, what it was known for */
  best?: Fact & { from: number; to: number; text: Text };
  /** what is there now, whose it is and whether one can go in; `year`: when we looked */
  today: Fact & { year: number; text: Text };
  /** small true stories, and legends called so */
  tales?: (Fact & { text: Text })[];
  /** the story aloud, about a minute: nothing in it that is not in the facts above */
  told: Text;
  /** for those who draw it: how it looked from a year to another; size, floors, roofs, colours, what stood where. English */
  looks: (Fact & { from: number; to?: number; text: string })[];
  /** pictures of sites/coimbra-timeline/images, the best first: folder/file */
  pictures?: string[];
  /** what nobody knows, or where the books disagree. English */
  open: string[];
  sources: Source[];
};

/** The card as it is told in one year: what has been, what is still to come, whose it is just then. */
export function tellIn(card: Card, year: number) {
  const last = card.to ?? Infinity;
  return {
    /** not yet, standing, gone */
    state: year < card.from ? 'before' as const : year < last ? 'stands' as const : 'gone' as const,
    been: card.life.filter((m) => m.year <= year), ahead: card.life.filter((m) => m.year > year),
    owner: card.owners.filter((o) => (o.from ?? -Infinity) <= year && year < (o.to ?? Infinity) && (o.from !== undefined || o.to !== undefined)).at(-1),
    best: card.best && (year < card.best.from ? 'ahead' as const : year > card.best.to ? 'been' as const : 'now' as const),
  };
}

const LANGS = ['en', 'pt', 'ru'] as const, CYRILLIC = /[а-яё]/i;
/** What is amiss with a card: an empty list if it can be shown. */
export function amiss(card: Card, id: string, thisYear = 2026): string[] {
  const out: string[] = [], say = (what: string) => out.push(`${id}: ${what}`), sources = new Set(card.sources.map((s) => s.id)), used = new Set<string>();
  const text = (t: Text | undefined, where: string, most: number, least = 2) => {
    for (const l of LANGS) {
      const s = t?.[l]; if (!s || s.trim().length < least) { say(`${where} has no ${l}`); continue; }
      if (s.length > most) say(`${where} is too long in ${l}: ${s.length} letters, ${most} at most`);
      if (l !== 'ru' && CYRILLIC.test(s)) say(`${where} has Russian letters in ${l}`); if (l === 'ru' && !CYRILLIC.test(s)) say(`${where} is not Russian in ru`);
    }
  };
  const fact = (f: Fact | undefined, where: string) => { if (!f?.src?.length) say(`${where} has no source`); for (const s of f?.src ?? []) { used.add(s); if (!sources.has(s)) say(`${where} names a source that is not there: ${s}`); } if (!['document', 'scholar', 'press', 'legend', 'guess'].includes(f?.sure as string)) say(`${where}: how sure is it?`); };
  if (card.id !== id) say(`its id is ${card.id}`);
  text(card.name, 'name', 80); text(card.short, 'short', 360, 40); text(card.told, 'told', 1700, 350);
  const [lng, lat] = card.at; if (!(lng > -8.75 && lng < -8.1 && lat > 39.95 && lat < 40.4)) say(`it lies at ${lng}, ${lat}`);
  if (card.stands === 'gone' && card.to === undefined) say('it is gone, but when?'); if (card.stands !== 'gone' && card.to !== undefined) say(`it stands, but ends in ${card.to}`);
  if (card.to !== undefined && card.to <= card.from) say('it ends before it begins');
  if (!card.life.length) say('nothing ever happened to it');
  card.life.forEach((m, i) => {
    const where = `life ${i + 1} (${m.year})`; text(m.text, where, 420, 12); fact(m, where);
    if (m.until !== undefined && m.until < m.year) say(`${where} ends before it begins`); if (m.year > thisYear) say(`${where} is in the future`);
    if (i && m.year < card.life[i - 1].year) say(`${where} comes after ${card.life[i - 1].year}`);
  });
  card.owners.forEach((o, i) => { const where = `owner ${i + 1}`; text(o.who, where, 160); if (o.how) text(o.how, `${where}, how`, 300); fact(o, where); if (o.from !== undefined && o.to !== undefined && o.to < o.from) say(`${where} ends before it begins`); });
  if (card.best) { text(card.best.text, 'best years', 700, 40); fact(card.best, 'best years'); }
  text(card.today?.text, 'today', 420, 20); fact(card.today, 'today');
  card.tales?.forEach((t, i) => { text(t.text, `tale ${i + 1}`, 520, 30); fact(t, `tale ${i + 1}`); });
  card.looks.forEach((l, i) => { if (l.text.length < 20) say(`look ${i + 1} says nothing`); fact(l, `look ${i + 1}`); });
  for (const s of card.sources) { if (!s.title) say(`source ${s.id} has no title`); if (!s.url && !s.page) say(`source ${s.id}: where is it to be read?`); if (!s.file && !s.closed) say(`source ${s.id}: no copy of it is kept, and no word why`); if (!used.has(s.id)) say(`source ${s.id} stands for nothing`); }
  return out;
}
