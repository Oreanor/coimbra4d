import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '@/config/basePath';
import { CITY_ORIGIN } from '../../cities/active';
import { project } from '../../cities/project';
import { FreeEye, metresFrom } from '../../lib/FreeEye';
import { levelOf, setLevelParam, type Level } from '../../lib/looks/level';
import { Passage } from '../../lib/passage/Passage';
import { Patience } from '../../lib/passage/patience';
import { SNAPSHOTS } from '../../lib/snapshots';
import type { TownMap } from '../../lib/TownMap';
import { EPOCHS, type HouseAge } from '../../lib/town/ages';
import { FountainSound } from '../../lib/town/fountainSound';
import type { HouseEvidence, HouseLayer, TrustCounts } from '../../lib/town/trust';
import { startCamera, startPoint } from '../../lib/viewer/start';
import { placeSelection } from './placeSelection';
import { bindControls, type Face } from './controls';
import { mapFactory } from './mapFactory';
import { markerLayout } from './markerLayout';
import { namesOf, transitionNames, type Named } from './names';
import { cameraSession, goneBack, keep, recall, rememberCamera } from './preferences';
import { useStories } from './useStories';

type CityViewer = { readonly map: TownMap; eye: FreeEye; passage: Passage };
declare global {
  interface Window {
    __city?: CityViewer;
    __coimbra?: CityViewer;
  }
}

export type ViewerProps = {
  entered: boolean;
  onProgress: (share: number) => void;
  onFailure: (error: unknown) => void;
  onEnter: () => void;
};

const NAME_BATCH = 8;
const NAME_DELAY = 60;

/** Mounted in the browser only. Keep the WebGL scene alive across UI and language changes. */
export function useScene({ entered, onProgress, onFailure, onEnter }: ViewerProps) {
  const host = useRef<HTMLDivElement>(null),
    overlay = useRef<HTMLDivElement>(null);
  const markerLayer = useRef<HTMLDivElement>(null);
  const eyeRef = useRef<FreeEye>(null),
    passage = useRef<Passage>(null);
  const enteredRef = useRef(entered);
  useEffect(() => {
    enteredRef.current = entered;
  }, [entered]);
  const [initial] = useState(() => {
    const params = new URLSearchParams(location.search);
    return {
      params,
      point: startPoint(params),
      camera: startCamera(params, cameraSession()),
      level: levelOf(params.get('level') ?? recall('level')),
    };
  });
  const hourRef = useRef(initial.camera.hour);
  const [hour, setHour] = useState(initial.camera.hour);
  const [face, setFace] = useState<Face | null>(null);
  const [point, setPoint] = useState(initial.point);
  const [names, setNames] = useState<Named[]>([]);
  const [keysShown, setKeysShown] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const [waterSound, setWaterSound] = useState(() => recall('fountainSound') !== '0');
  const sound = useRef<FountainSound | null>(null);
  const { cards, story, lost, selectStory, drop, show } = useStories();
  const [making, setMaking] = useState<number | null>(null),
    [missed, setMissed] = useState<number | null>(null);
  const [layer, setLayer] = useState<HouseLayer>(null),
    layerRef = useRef(layer);
  const [counts, setCounts] = useState<number[] | null>(null),
    [trustCounts, setTrustCounts] = useState<TrustCounts | null>(null);
  const [house, setHouse] = useState<HouseAge | HouseEvidence | null>(null);
  const showHouses = useCallback((next: HouseLayer) => {
    if (!next || next === 'trust' || layerRef.current === 'trust') setHouse(null);
    layerRef.current = next;
    setLayer(next);
    passage.current?.showHouses(next);
  }, []);
  const signs = useRef(new Map<string, HTMLButtonElement>()),
    onName = useRef<(id: string) => void>(() => {});

  const chooseLevel = (level: Level) => {
    const eye = eyeRef.current,
      url = new URL(location.href);
    keep('level', level);
    if (eye)
      rememberCamera({
        at: eye.at,
        height: eye.height,
        heading: eye.heading,
        tilt: eye.tilt,
        hour: hourRef.current,
      });
    setLevelParam(url.searchParams, level, recall('level'));
    history.replaceState(history.state, '', url);
    location.reload();
  };

  const choosePoint = useCallback(
    (index: number) => {
      const years = passage.current;
      if (!years) return;
      if (index === years.wishes.shown) selectStory('year');
      years.ask(index);
    },
    [selectStory],
  );

  const mount = useCallback(() => {
    const { camera, params, level } = initial;
    const container = host.current!,
      ui = overlay.current!;
    const eye = (eyeRef.current = new FreeEye());
    eye.go({ ...camera, id: 'start' });
    if (navigator.webdriver || camera.enter) onEnter();
    if (params.get('trust') === '1') showHouses('trust');
    else if (params.get('ages') === '1') showHouses(EPOCHS.map(() => true));
    const { make, preload } = mapFactory(
      container,
      params,
      level,
      () => hourRef.current,
      () => layerRef.current,
    );
    let shown: Named[] = [],
      point = initial.point,
      ready = false;
    let selection: ReturnType<typeof placeSelection>;
    let batchTimer = 0;
    const publish = (next: Named[], count = next.length) => {
      clearTimeout(batchTimer);
      shown = next;
      function batch(n: number) {
        setNames(n >= next.length ? next : next.slice(0, n));
        if (n < next.length) batchTimer = window.setTimeout(batch, NAME_DELAY, n + NAME_BATCH);
      }
      batch(count);
    };
    const countsOf = (map: TownMap) => {
      setCounts(map.ages);
      setTrustCounts(map.trustCounts);
    };
    let years: Passage;
    try {
      years = new Passage(
        make,
        point,
        {
          wished: (making, missed) => {
            setMaking(making);
            setMissed(missed);
          },
          coming: (year, map) => {
            const next = transitionNames(shown, map && namesOf(map, year, cards.current));
            publish(next, shown.length + NAME_BATCH);
          },
          year: (year) => {
            point = year;
            countsOf(years.visibleMap);
            selection.cancel();
            setPoint(year);
            setHouse(null);
            selectStory('year');
            const url = new URL(location.href);
            url.searchParams.set('year', String(SNAPSHOTS[year].year));
            history.replaceState(history.state, '', url);
          },
          ended: (year) => publish(namesOf(years.front, year, cards.current)),
        },
        preload,
      );
    } catch (error) {
      onFailure(error);
      return;
    }
    passage.current = years;
    const layout = markerLayout(container, eye, years, signs.current);
    window.__city = {
      get map() {
        return years.front;
      },
      eye,
      passage: years,
    };
    if (!project) window.__coimbra = window.__city;
    const audible = recall('fountainSound') !== '0';
    const fountains = (sound.current = new FountainSound(asset('/audio/fountain.wav'), audible));
    let heard = 0;

    selection = placeSelection({
      eye,
      years,
      ui,
      names: () => shown,
      year: () => SNAPSHOTS[point].year,
      show,
      drop,
    });
    onName.current = selection.open;

    const controls = bindControls({
      container,
      ui,
      eye,
      years,
      hourRef,
      layerRef,
      ready: () => ready,
      isEntered: () => enteredRef.current,
      setHour,
      setFace,
      setHouse,
      setKeysShown,
      setUiHidden,
      choosePoint,
      away: () => {
        selection.cancel();
        drop();
        setHouse(null);
      },
      touch: selection.touch,
    });
    let frame = 0,
      last = performance.now(),
      told = -1;
    const patience = new Patience();
    let loadedCards = cards.current;
    const refresh = (now: number) => {
      if (loadedCards !== cards.current && !years.preparing) {
        loadedCards = cards.current;
        publish(namesOf(years.front, point, loadedCards));
        layout.invalidate();
      }
      selection.step(now);
      if (ui.hidden || ui.inert || markerLayer.current?.hidden) layout.invalidate();
      else layout.update(now, shown, selection.chosen());
      if (eye.altitude != null && now - heard >= 50) {
        heard = now;
        const [east, north] = metresFrom(eye.at, CITY_ORIGIN);
        fountains.listen(years.fountainFlows(), east, eye.altitude, -north, eye.heading);
      }
    };
    const load = (now: number) => {
      const map = years.front;
      if (map.farError || map.townError) throw map.farError || map.townError;
      const share = map.placeShare();
      if (patience.over(share, now, map.loadSteps, map.building)) throw new Error('Map loading stalled');
      if (share >= 1) {
        ready = true;
        goneBack();
        loadedCards = cards.current;
        publish(namesOf(map, point, loadedCards));
        countsOf(map);
        onProgress(1);
      } else if (Math.floor(share * 100) !== told) {
        told = Math.floor(share * 100);
        onProgress(share);
      }
    };
    const step = (now: number) => {
      try {
        controls.step(Math.min(0.1, (now - last) / 1000));
        last = now;
        if (ready) refresh(now);
        else load(now);
        frame = requestAnimationFrame(step);
      } catch (error) {
        onFailure(error);
      }
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(batchTimer);
      controls.dispose();
      delete window.__city;
      if (!project) delete window.__coimbra;
      passage.current = null;
      fountains.dispose();
      sound.current = null;
      years.remove();
    };
  }, [initial, cards, drop, show, selectStory, choosePoint, showHouses, onProgress, onFailure, onEnter]);

  useEffect(() => {
    // Defer GPU work until commit has settled. A cancelled mount (including
    // React's development replay) must never start workers or compile shaders.
    let dispose: (() => void) | undefined;
    const start = requestAnimationFrame(() => {
      try {
        dispose = mount();
      } catch (error) {
        onFailure(error);
      }
    });
    return () => {
      cancelAnimationFrame(start);
      dispose?.();
    };
  }, [mount, onFailure]);

  return {
    host,
    overlay,
    markerLayer,
    names,
    signs,
    onName,
    uiHidden,
    timeline: { point, making, missed, choosePoint, lost, layer, counts, trustCounts, house, showHouses },
    story,
    drop,
    face,
    hour,
    keysShown,
    setKeysShown,
    sound,
    waterSound,
    setWaterSound,
    level: initial.level,
    chooseLevel,
  };
}
