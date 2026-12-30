import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '@/config/basePath';
import { project } from '../../cities/project';
import type { Card } from '../../lib/town/cards';
import { cardOf, type CardList } from '../../lib/town/markers';
import type { Named } from './names';

export type Story = 'year' | { card: Card; of: string } | { place: Named } | null;

async function readJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(asset(path), { signal });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

export function useStories() {
  const cards = useRef<CardList>({ of: {} });
  const request = useRef<AbortController | null>(null);
  const [story, setStory] = useState<Story>('year');
  const [lost, setLost] = useState(false);

  useEffect(() => {
    const index = new AbortController();
    if (!project) {
      void readJson<CardList>('/cards/index.json', index.signal)
        .then((list) => {
          if (!index.signal.aborted) cards.current = list;
        })
        .catch((error) => {
          if (index.signal.aborted) return;
          console.warn('[cards]', error);
          setLost(true);
        });
    }
    return () => {
      index.abort();
      request.current?.abort();
    };
  }, []);

  const selectStory = useCallback((next: Story) => {
    request.current?.abort();
    request.current = null;
    setLost(false);
    setStory(next);
  }, []);
  const drop = useCallback(() => selectStory(null), [selectStory]);

  const show = useCallback(
    (id: string, site: string | undefined, year: number, place?: Named) => {
      const key = cardOf(cards.current, { id, site }, year);
      if (!key) {
        selectStory(place ? { place } : null);
        return;
      }
      request.current?.abort();
      const { signal } = (request.current = new AbortController());
      setLost(false);
      void readJson<Card>(`/cards/${key}.json`, signal)
        .then((card) => {
          if (!signal.aborted) setStory({ card, of: id });
        })
        .catch((error) => {
          if (signal.aborted) return;
          console.warn('[cards]', error);
          setStory(place ? { place } : null);
          setLost(true);
        });
    },
    [selectStory],
  );

  return { cards, story, lost, selectStory, drop, show };
}
