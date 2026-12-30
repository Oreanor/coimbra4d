'use client';

import { useCallback, useEffect, useState } from 'react';
import { preload } from 'react-dom';
import { WebGLUnavailableError } from '@/world3d/map/WebGLUnavailableError';
import { asset } from '@/config/basePath';
import { useLang } from '@/i18n/react';
import { hasPlants, SNAPSHOTS } from '../lib/snapshots';
import { UI, say } from '../lib/uiText';
import { startPoint } from '../lib/viewer/start';
import Loading from './Loading';

type Scene = typeof import('./_viewer/Viewer').default;

/** Download only the selected landscape while the renderer is being parsed. */
function warmStart(params: URLSearchParams) {
  const snapshot = SNAPSHOTS[startPoint(params)];
  const options = { as: 'fetch', crossOrigin: 'anonymous' } as const;
  if (params.get('town') !== '0') preload(asset(snapshot.town), options);
  preload(asset(snapshot.far), options);
  if (hasPlants(snapshot.id)) preload(asset(snapshot.plants), options);
}

export default function Timeline() {
  const lang = useLang();
  const [Viewer, setViewer] = useState<Scene | null>(null);
  const [share, setShare] = useState(0);
  const [blind, setBlind] = useState(false);
  const [failed, setFailed] = useState(false);
  const [entered, setEntered] = useState(false);
  const enter = useCallback(() => setEntered(true), []);
  const fail = useCallback((error: unknown) => {
    if (error instanceof WebGLUnavailableError) {
      setBlind(true);
      return;
    }
    console.error('[timeline]', error);
    setFailed(true);
  }, []);

  useEffect(() => {
    document.title = say(UI.title, lang);
  }, [lang]);
  useEffect(() => {
    let cancelled = false;
    if (typeof WebGL2RenderingContext === 'undefined') {
      setBlind(true);
      return;
    }
    // The development server disables caching of public assets.
    if (process.env.NODE_ENV === 'production') warmStart(new URLSearchParams(location.search));
    void import('./_viewer/Viewer')
      .then((module) => {
        if (!cancelled) setViewer(() => module.default);
      })
      .catch((error) => {
        if (!cancelled) fail(error);
      });
    return () => {
      cancelled = true;
    };
  }, [fail]);

  const visible = entered && share >= 1 && !failed && !blind;
  return (
    <main style={{ position: 'fixed', inset: 0, overflow: 'hidden', userSelect: 'none' }}>
      {Viewer && !failed && !blind && (
        <Viewer entered={visible} onProgress={setShare} onFailure={fail} onEnter={enter} />
      )}
      {!visible && (
        <Loading lang={lang} share={failed ? 0 : share} blind={blind} failed={failed} onEnter={enter} />
      )}
    </main>
  );
}
