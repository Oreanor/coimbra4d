import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { amiss, tellIn, type Card } from '../lib/town/cards.ts';

const folder = new URL('../data/cards/', import.meta.url);
const cards = existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, folder), 'utf8')) as Card] as const) : [];

test('every card can be shown: three languages, a source for every fact, years in order', () => {
  assert.deepEqual(cards.flatMap(([id, card]) => amiss(card, id)), []);
});
test('a card is told as of the year one stands in', () => {
  const tower = cards.find(([id]) => id === 'torre-dos-sinos-de-santa-cruz')?.[1]; assert.ok(tower);
  const then = tellIn(tower, 1845), now = tellIn(tower, 2026), early = tellIn(tower, 100);
  assert.equal(then.state, 'stands'); assert.equal(now.state, 'gone'); assert.equal(early.state, 'before');
  assert.ok(then.ahead.some((m) => m.year === 1935) && !then.been.some((m) => m.year === 1935));
  assert.equal(now.ahead.length, 0); assert.equal(then.been.length + then.ahead.length, tower.life.length);
});
test('a building belongs to one card, so that it is not named twice', () => {
  const whose = new Map<string, string>(), twice: string[] = [];
  // Whole places with parts of their own (the aqueduct within the convent's grounds, the press by the cathedral) and one garden kept under two names
  const allowed = new Set(['santa-clara-a-nova', 'se-velha-press', 'botanic-garden']);
  for (const [id, card] of cards) for (const it of new Set([id, ...(card.of ?? [])])) {
    if (whose.has(it) && !allowed.has(it)) twice.push(`${it}: ${whose.get(it)} and ${id}`);
    whose.set(it, id);
  }
  assert.deepEqual(twice, []);
});
