'use client';

// Coimbra through time (sites/coimbra-timeline/plan.md): the game's own map with a land of its own, without the game.
// Ten years to choose from, each with its own land and town. The eye stays where it is when the year changes: the new one is made ready beside
// the old, and then comes up through it as in water that was nudged (lib/passage/Passage.ts).
// A touch on a name or a mark over a place flies there (lib/Flight.ts) and tells its story; any key of flight, the wheel or a drag takes over on the way.
// W and S fly where it looks, A and D turn, while W is held the mouse steers, dragging with the left or middle button looks round, the wheel or E and Q rise and sink, Shift hurries, T goes on by an hour, Shift+T an hour back, 1 … 9, 0 or [ and ] change the year, K or Esc shows the keys. A story stays until one moves on. While T is down the dial of the hour stays at the top; a tap leaves it there about a second.
//
// Not a part of the game: only the engine's libraries are shared, and nothing in them is made for this page (lib/PlaceMap.ts).
//
//   ?year=aeminium|y650|qulumriya|…     which point of the timeline (lib/town/years.ts)
//   &view=hill|river|farBank|high     where to begin
//   &at=lng,lat &height=2 &heading=90 &tilt=0     or any place: the eye over the ground, m, and where it looks
//   &level=low|medium|high     how rich the picture is
//   &hour=0 … 23     by the sun; the day is always the same one in July
//   &town=1     with the houses (while they are being drawn)
//   &ages=1     the houses in the colours of their age
//   &trust=1    evidence for buildings at this location in this year
//
// window.__coimbra: { map, eye, passage }; passage.hold = 0 … 1 stops the wave there, to be looked at (null: on)

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { TownMap, type Sign } from '../lib/TownMap';
import { asset } from '@/config/basePath';
import { graphicsQuality } from '@/game/graphicsQuality';
import { FORUM, NEAR_AT, NEAR_REACH, PLACES, SNAPSHOTS, VIEWS, type Trust } from '../lib/coimbra';
import { MapSheet } from './MapSheet';
import AgePanel from './AgePanel';
import TrustPanel from './TrustPanel';
import KeysPanel from './KeysPanel';
import ClockFace from './ClockFace';
import Settings, { type Theme } from './Settings';
import Loading from './Loading';
import { Narration } from './Narration';
import type { VoiceChoice } from '../lib/narration';
import { PANEL_STYLE, Panel, SURENESS } from './Panel';
import PlaceCard from './PlaceCard';
import { EPOCHS, type HouseAge } from '../lib/town/ages';
import { LEVELS, TRUST_COLOURS, type Evidence, type HouseLayer, type TrustCounts } from '../lib/town/trust';
import { FountainSound } from '../lib/town/fountainSound';
import type { Card } from '../lib/town/cards';
import { FreeEye, hiddenByLand, metresFrom } from '../lib/FreeEye';
import { dragLook } from '../lib/mouseLook';
import { Flight, isThere, type Goal } from '../lib/Flight';
import { cardOf, marksOf, type CardList } from '../lib/town/markers';
import { PLACES_TEXT } from '../lib/town/placeTexts';
import { Passage } from '../lib/passage/Passage';
import { Patience } from '../lib/passage/patience';
import { TRUST, UI, placeText, say, townAndTime, yearText } from '../lib/texts';
import { clock } from '../lib/summerClock';
import { plainIn } from '../lib/town/years';
import { levelOf } from '../lib/looks/level';
import { GRID } from '../lib/maps/format';
import { MapReader, type MapStart } from '../lib/maps/reader';
import { mapLoading } from '../lib/maps/loading';
import { givesWay, nameThen, riverTrust } from '../lib/town/namesThen';
import { type Lang } from '@/i18n/messages';
import { useLang } from '@/i18n/react';
import type { LngLat } from '@/world3d/mercator';

const TRUST_COLOR: Record<Trust, string> = SURENESS;
const KEYS = new Set(['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyE', 'KeyQ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
declare global { interface Window { __coimbra?: { readonly map: TownMap; eye: FreeEye; passage: Passage } } }

/** What was chosen before, kept by the browser if it keeps anything. */
const recall = (what: string) => { try { return localStorage.getItem(`coimbra.${what}`); } catch { return null; } };
const keep = (what: string, value: string) => { try { localStorage.setItem(`coimbra.${what}`, value); } catch { /* for this visit only */ } };

/** the right third of the picture, for the story of a place */
const THIRD = 'max(33.333% - 16px, 320px)';

/** the hour it opens at: the sun on the town's side of the hill, from over the river */
const START = 16;

/** A name over a place: a building's, `top` over the sea, or one that stands without a town, `up` over the ground. */
type Named = { id: string; site?: string; at: LngLat; trust: Trust; top?: number; up?: number; source: { text: string; url?: string };
  /** it has no name of its own on the picture, only a story: a mark, and this is what it is called */
  name?: Record<Lang, string>; approximate?: boolean; needsModel?: boolean;
  /** what it was called in the year that is shown, where that is not what it is called today */
  called?: Record<Lang, string>;
  /** the building under it, for whoever flies there */
  base?: number; wide?: number; front?: number;
  /** while the wave runs: it is not there in the year to come; it was not there before; or it is there in both, and then so */
  gone?: boolean; fresh?: boolean; then?: Named };
const named = (sign: Sign): Named => ({ ...sign, source: { text: sign.source } });
const RIVER_NAME = PLACES.filter((p) => p.id === 'mondego');
const namesOf = (map: TownMap, year: number, list: CardList): Named[] => {
  const bodies = new Map(map.volumes.map((v) => [v.id, v])), signed = new Set(map.signs.map((s) => s.id));
  const then = SNAPSHOTS[year].year;
  const signs = map.signs.filter((sign) => !givesWay(sign.id, signed))
    .map((sign) => { const v = bodies.get(sign.id); return {  ...named(sign), approximate: list.places?.[cardOf(list, sign, then) ?? '']?.sure === false, called: nameThen(sign.id, then), base: v?.base, wide: v?.wide, front: v?.front }; });
  const marks = marksOf(map.volumes, signed, list, then, PLACES_TEXT).map((it) => ({ ...it, source: { text: it.source } }));
  return [...signs, ...marks, ...(map.signs.length ? RIVER_NAME : year ? [] : PLACES).map((it) => it.id === 'mondego' ? { ...it, trust: riverTrust(then) } : it)];
};
/** a mark farther off than this stays a dot, m: only the great names are written out from afar; and a near mark gives way to a name so much farther */
const WRITTEN = 260, GIVES_WAY = 120;
/** the names of what is new stay lit so long, ms */
const LIT = 5000;
const FADE_MS = 260;
const STYLE = `
  .cb-overlay { transition: opacity ${FADE_MS}ms ease; }
  .cb-overlay[inert] { opacity: 0; }
  .cb-name { transition: box-shadow 0.9s, background-color 0.9s; }
  [data-lit] .cb-name { background-color: var(--cb-lit) !important; box-shadow: 0 0 0 2px rgba(222, 160, 62, 0.95), 0 0 26px 6px rgba(255, 205, 110, 0.85); }
  .cb-come { animation: cb-come 0.9s ease-out; }
  @keyframes cb-come { from { opacity: 0; } }
  .cb-wait { animation: cb-wait 1.8s ease-in-out infinite; }
  @keyframes cb-wait { 50% { box-shadow: 0 0 0 6px rgba(166, 112, 34, 0.28); } }
  .cb-sign { position: absolute; left: 0; top: 0; border: 0; padding: 0; background: none; cursor: pointer; will-change: transform; }
  .cb-sign:hover, .cb-sign:focus-visible { z-index: 1; }
  .cb-stem { display: block; width: 2px; height: 26px; margin: 0 auto; background: rgba(255, 252, 244, 0.86); }
  .cb-dot { display: none; width: 13px; height: 13px; margin: 5px; border-radius: 50%; border: 3px solid; background: var(--cb-solid); box-shadow: 0 1px 4px rgba(40, 34, 26, 0.55); transition: transform 0.15s; }
  .cb-sign[data-missing] .cb-dot { border-radius: 2px; background: #ffcb75; }
  .cb-sign[data-approx] .cb-dot { border-style: dashed; width: 16px; height: 16px; margin: 3.5px; }
  .cb-sign[data-approx] .cb-name { outline: 1px dashed currentColor; }
  .cb-sign[data-dot] .cb-dot { display: block; }
  .cb-sign[data-dot]:hover .cb-dot { transform: scale(1.35); }
  .cb-sign[data-dot] .cb-stem { display: none; }
  .cb-sign[data-dot] .cb-name { position: absolute; left: 50%; bottom: 25px; transform: translateX(-50%); opacity: 0; pointer-events: none; }
  .cb-sign[data-dot]:hover .cb-name, .cb-sign[data-dot]:focus-visible .cb-name { opacity: 1; }
  .cb-timeline { right: 256px; }
  .cb-sheet { bottom: 16px; width: 224px; }
  .cb-tools { flex: none; display: flex; flex-wrap: wrap; gap: 10px; }
  .cb-tools button { pointer-events: auto; }
  .cb-clock { position: absolute; left: 50%; top: 16px; z-index: 5; display: flex; flex-direction: column; align-items: center; gap: 4px; transform: translateX(-50%); pointer-events: none; transition: opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease; }
  .cb-clock[data-out] { opacity: 0; transform: translateX(-50%) translateY(-8px); }
  .cb-clock svg { display: block; filter: drop-shadow(0 6px 16px rgba(38, 30, 18, 0.28)); }
  .cb-clock-time { padding: 2px 10px; border-radius: 10px; background: var(--cb-paper); color: var(--cb-ink); font: 15px/1.3 Georgia, serif; box-shadow: 0 0 0 1px var(--cb-rule); }
  @media (max-width: 640px) {
    .cb-timeline { right: 16px; }
    .cb-timeline nav { overflow-x: auto; }
    .cb-tools { margin-right: 136px; }
    .cb-sheet { bottom: 80px; width: 120px; }
  }
  @media (prefers-reduced-motion: reduce) { .cb-come, .cb-wait { animation: none; } .cb-name, .cb-overlay, .cb-clock { transition: none; } }`;

/** The plate over a place; where it is and how clearly it is seen is set from outside, picture by picture. */
const Name = memo(function Name({ id, its, trust, lang, signs, onOpen, approximate, needsModel }: { approximate?: boolean; needsModel?: boolean; id: string; its?: Record<Lang, string>; trust: Trust; lang: Lang; signs: { current: Map<string, HTMLButtonElement> }; onOpen: { current: (id: string) => void } }) {
  const name = say(its ?? placeText(id).name, lang);
  const status = [approximate && say(UI.approximateSite, lang), needsModel && say(UI.needsModel, lang)].filter(Boolean).join(' · ');
  return <button type="button" className="cb-sign" data-approx={approximate || undefined} data-missing={needsModel || undefined}
    aria-label={[say(UI.about, lang, { name }), status].filter(Boolean).join(' · ')} ref={(node) => { if (node) signs.current.set(id, node); else signs.current.delete(id); }}
    onClick={(e) => { onOpen.current(id); e.currentTarget.blur(); }}
    style={{ visibility: 'hidden' }}>
    <span className="cb-paper cb-name" style={{ display: 'block', padding: '4px 11px', fontSize: 15, borderBottom: `3px solid ${TRUST_COLOR[trust]}`, whiteSpace: 'nowrap' }}>{approximate && '≈ '}{name}
      {status && <small style={{ display: 'block', fontSize: 12 }}>{status}</small>}
    </span>
    <span className="cb-stem" />
    <span className="cb-dot" style={{ borderColor: TRUST_COLOR[trust] }} />
  </button>;
});

export default function Timeline() {
  const host = useRef<HTMLDivElement>(null), eyeRef = useRef<FreeEye>(null), hourRef = useRef<number>(null);
  const [share, setShare] = useState(0), [failed, setFailed] = useState(false), [open, setOpen] = useState<Named | null>(null), [names, setNames] = useState<Named[]>([]);
  const [point, setPoint] = useState(0), snapshot = SNAPSHOTS[point], first = useRef(0), passage = useRef<Passage>(null);
  // the year that is on its way, and the one that did not come
  const [making, setMaking] = useState<number | null>(null), [missed, setMissed] = useState<number | null>(null);
  const lang = useLang(), town = yearText(snapshot.id, snapshot.year);
  // the text of a year folds when one moves on, and opens again when another year comes
  const [folded, setFolded] = useState(false), [theme, setTheme] = useState<Theme>('light');
  const [uiHidden, setUiHidden] = useState(false), overlay = useRef<HTMLDivElement>(null);
  const [markersShown, setMarkersShown] = useState(true), markerLayer = useRef<HTMLDivElement>(null);
  const [waterSound, setWaterSound] = useState(true), sound = useRef<FountainSound | null>(null);
  const [voice, setVoice] = useState<VoiceChoice>('female');
  useEffect(() => {
    setFolded(recall('folded') === '1');
    setMarkersShown(recall('markers') !== '0');
    setTheme(recall('theme') === 'dark' ? 'dark' : 'light');
    setVoice(recall('voice') === 'male' ? 'male' : 'female');
  }, []);
  const [hour, setHour] = useState(START), [keysShown, setKeysShown] = useState(false);
  const [face, setFace] = useState<{ from: number; to: number; out: boolean } | null>(null);
  const [layer, setLayer] = useState<HouseLayer>(null), layerRef = useRef(layer);
  const [counts, setCounts] = useState<number[] | null>(null), [trustCounts, setTrustCounts] = useState<TrustCounts | null>(null);
  const [house, setHouse] = useState<HouseAge | Evidence | null>(null);
  const ages = layer === 'trust' ? null : layer;
  const showHouses = useCallback((next: HouseLayer) => {
    if (!next || next === 'trust' || layerRef.current === 'trust') setHouse(null);
    layerRef.current = next;
    setLayer(next);
    passage.current?.showHouses(next);
  }, []);
  // the stories of the places (public/cards): one stays open while the years change, for it is told of each of them
  const [card, setCard] = useState<Card | null>(null), [touched, setTouched] = useState(''), cards = useRef<CardList>({ of: {} });
  useEffect(() => { void fetch(asset('/cards/index.json')).then((r) => r.ok ? r.json() : null).then((list) => { if (list) cards.current = list; }).catch(() => {}); }, []);
  // (only the last one asked for is shown, however late the answer to an earlier one comes)
  const wanted = useRef(0), [lost, setLost] = useState(false), drop = useCallback(() => { wanted.current++; setLost(false); setCard(null); }, []);
  const show = useCallback((id: string, site: string | undefined, year: number, place?: Named) => {
    const turn = ++wanted.current, its = cardOf(cards.current, { id, site }, year);
    setLost(false);
    if (!its) { if (place) { setCard(null); setOpen(place); } return; }
    void fetch(asset(`/cards/${its}.json`)).then((r) => { if (!r.ok) throw new Error(`card ${its}: ${r.status}`); return r.json() as Promise<Card>; }).then((it) => { if (turn === wanted.current) { setOpen(null); setTouched(id); setCard(it); } })
      .catch((error) => { console.warn('[timeline]', error); if (turn !== wanted.current) return; setCard(null); if (place) setOpen(place); setLost(true); });
  }, []);
  const signs = useRef(new Map<string, HTMLButtonElement>()), onName = useRef<(id: string) => void>(() => {});

  // (the address is the browser's: it is read after the first picture of the page)
  const [asked, setAsked] = useState(false), [blind, setBlind] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(location.search), eye = eyeRef.current = new FreeEye();
    eye.go(VIEWS.find((v) => v.id === p.get('view')) ?? VIEWS[2]);
    const place = p.get('at')?.split(',').map(Number), number = (name: string, or: number) => p.has(name) ? Number(p.get(name)) : or;
    if (place?.length === 2 && place.every(Number.isFinite)) eye.at = [place[0], place[1]];
    eye.height = number('height', eye.height); eye.heading = number('heading', eye.heading); eye.tilt = number('tilt', eye.tilt);
    hourRef.current = Math.floor(number('hour', START)) % 24;
    if (p.get('trust') === '1') showHouses('trust');
    else if (p.get('ages') === '1') showHouses(EPOCHS.map(() => true));
    const year = SNAPSHOTS.findIndex((it) => it.id === p.get('year') || String(it.year) === p.get('year'));
    if (year > 0) { first.current = year; setPoint(year); }
    // (nothing here can be shown without it: said in words, not with the framework's own page)
    if (!document.createElement('canvas').getContext('webgl2')) { setBlind(true); return; }
    setAsked(true);
  }, [showHouses]);

  useEffect(() => {
    if (!asked) return;
    const p = new URLSearchParams(location.search), container = host.current!, ui = overlay.current!, eye = eyeRef.current!;
    const here = (path: string) => new URL(asset(path), location.origin).href.replace(/%7B/g, '{').replace(/%7D/g, '}');
    const level = levelOf(p.get('level')), town = p.get('town') !== '0';
    const network = (navigator as Navigator & { connection?: Parameters<typeof mapLoading>[2] }).connection;
    const { prepared, preload } = mapLoading(p, process.env.NODE_ENV === 'production', network);
    const compiled: Record<string, MapStart> = prepared
      ? JSON.parse(process.env.NEXT_PUBLIC_COIMBRA_MAPS || '{}') : {};
    const pack = (year: number) => compiled[year + '-' + level];
    const reliefFiles: Record<string, string> = network?.saveData || ['slow-2g', '2g', '3g'].includes(network?.effectiveType ?? '')
      ? {} : JSON.parse(process.env.NEXT_PUBLIC_COIMBRA_RELIEF || '{}');
    const make = (point: number, beside?: TownMap) => {
      const snapshot = SNAPSHOTS[point];
      const start = pack(snapshot.year);
      const relief = reliefFiles[snapshot.year + '-' + level];
      const map = new TownMap({ beside, container, center: FORUM, zoom: 16, pitch: 80, bearing: 0, maxPitch: 175, region: 'Portugal', level, town: town ? here(snapshot.town) : undefined,
        reader: start ? new MapReader(start, snapshot.year, GRID[level], here, town) : undefined,
        reliefUrl: !start && relief ? here('/maps/' + relief + '.bin') : undefined,
        place: { year: snapshot.year, tiles: here(snapshot.tiles), dem: here(snapshot.dem), plants: here(snapshot.plants), leaves: here('/plants/leaves.webp'), at: NEAR_AT, reach: NEAR_REACH, far: here(snapshot.far), plain: plainIn(snapshot.year) } });
      map.setRelief(true);
      map.setInteractive({ pan: false, rotate: false });
      map.setHour(hour, true);
      map.showHouses(layerRef.current);
      map.applyLook(graphicsQuality('ultra', window.devicePixelRatio || 1));
      return map;
    };
    let hour = hourRef.current ?? START, shown: Named[] = [], point = first.current, ready = false;
    /** when each new name was lit */
    const lit = new Map<string, number>();
    const years = passage.current = new Passage(make, point, {
      wished: (making, missed) => { setMaking(making); setMissed(missed); },
      coming: (year, map) => {
        const now = shown.filter((it) => !it.fresh), next = new Map((map ? namesOf(map, year, cards.current) : []).map((it) => [it.id, it])), old = new Set(now.map((it) => it.id));
        shown = map ? [...now.map((it) => ({ ...it, gone: !next.has(it.id), then: next.get(it.id) })), ...[...next.values()].filter((it) => !old.has(it.id)).map((it) => ({ ...it, fresh: true }))]
          : now.map((it) => ({ ...it, gone: undefined, then: undefined }));
        // (a few at a time: eighty new ones at once would stop the picture)
        const all = shown, more = (n: number) => { if (shown !== all) return; setNames(all.slice(0, n)); if (n < all.length) setTimeout(more, 60, n + 8); };
        more(now.length + 8);
      },
      year: (year) => {
        point = year; first.current = year;
        setCounts(years.visibleMap.ages); setTrustCounts(years.visibleMap.trustCounts);
        setPoint(year); setOpen(null); setHouse(null); setFolded(false); keep('folded', '0');
        const url = new URL(location.href);
        url.searchParams.set('year', String(SNAPSHOTS[year].year));
        history.replaceState(history.state, '', url);
      },
      ended: (year) => { shown = namesOf(years.front, year, cards.current); heights.clear(); setNames(shown); },
    }, preload);
    setHour(hour);
    window.__coimbra = { get map() { return years.front; }, eye, passage: years };
    const audible = recall('fountainSound') !== '0';
    setWaterSound(audible);
    const fountains = sound.current = new FountainSound(asset('/audio/fountain.wav'), audible);
    let heard = 0;

    /** To a place one has touched: over the roofs and down before it; it stays where it is if one stands before it already. */
    const flyTo = (it: Named) => {
      const map = years.front, land = it.base ?? map.groundAt(it.at, null);
      if (!ready || eye.altitude == null || land == null) return;
      const body = map.volumes.find((v) => v.id === it.id), goal: Goal = { at: it.at, base: land, top: body?.top ?? it.top ?? land + (it.up ?? 10), wide: it.wide ?? 40, front: it.front };
      const from = { at: eye.at, altitude: eye.altitude, heading: eye.heading, tilt: eye.tilt };
      if (isThere(from, goal, map)) return;
      eye.flight = new Flight(from, goal, map);
      if (calm.matches) eye.glide(eye.flight.seconds);
    };
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    // Keep the old panels in place while they fade, then load the new story during the flight.
    let pending: { place: Named; after: number } | null = null;
    const story = (it: Named) => show(it.id, it.site, SNAPSHOTS[point].year, it.name && !Object.hasOwn(PLACES_TEXT, it.id) ? undefined : it);
    onName.current = (id) => {
      const it = shown.find((p) => p.id === id);
      if (!it) return;
      flyTo(it);
      if (eye.flight) { setFolded(true); keep('folded', '1'); }
      if (!eye.flight || calm.matches) return story(it);
      ui.inert = true;
      pending = { place: it, after: performance.now() + FADE_MS };
    };
    const down = new Set<string>();
    let frame = 0, last = performance.now(), told = -1, looked = 0;
    const patience = new Patience();
    const heights = new Map<string, number>(), hidden = new Set<string>(), covered = new Set<string>(), crowded = new Set<string>();
    let hung = -1, asking = 0;
    /** The names over the places: always as big, dimmer behind a hill; of two that would lie on one another the nearer place keeps its own. */
    let loadedCards = cards.current;
    const hang = (now: number) => {
      if (ready && loadedCards !== cards.current && !years.preparing) {
        loadedCards = cards.current;
        shown = namesOf(years.front, point, loadedCards);
        setNames(shown);
        looked = -Infinity;
      }
      // Landing and manual takeover both clear eye.flight. H still controls hidden independently.
      if (ui.inert && !eye.flight) ui.inert = false;
      if (pending && (!eye.flight || now >= pending.after)) { story(pending.place); pending = null; }
      // Recheck positions and overlaps on the first frame after the markers return.
      if (ui.hidden || ui.inert || markerLayer.current?.hidden) { looked = -Infinity; return; }
      const look = now - looked > 250, map = years.front;
      // (where they hang is taken from the picture on the screen: without a new one there is nothing to move)
      if (!look && map.pictures === hung && !years.running) return;
      hung = map.pictures;
      if (look) looked = now;
      const { clientWidth, clientHeight } = container, taken: [number, number, number, number][] = [], seenNow: { place: Named; top: number; x: number; y: number; far: number; opacity: number }[] = [];
      const share = years.passed();
      for (const it of shown) {
        const sign = signs.current.get(it.id);
        if (!sign) continue;
        // the wave takes the old names with it and leaves the new ones lit
        const place = it.then && share > 0.5 ? it.then : it, there = it.gone ? 1 - share : it.fresh ? share : 1;
        if (it.fresh && share > 0.4 && !lit.has(it.id)) { lit.set(it.id, now); sign.dataset.lit = ''; }
        else if (lit.has(it.id) && now - lit.get(it.id)! > LIT) { lit.delete(it.id); delete sign.dataset.lit; }
        if (there < 0.02) { sign.style.visibility = 'hidden'; continue; }
        if (look && place.top == null) {
          const land = map.groundAt(place.at, null);
          if (land != null) heights.set(place.id, land + (place.up ?? 0));
        }
        const top = place.top ?? heights.get(place.id), at = top == null ? null : map.project(place.at, top);
        const seen = !!at && at.x > -200 && at.y > -60 && at.x < clientWidth + 200 && at.y < clientHeight + 60;
        if (look && seen && eye.altitude != null) hidden[hiddenByLand((q) => map.groundAt(q, null), eye.at, eye.altitude, place.at, top!) ? 'add' : 'delete'](place.id);
        if (seen) seenNow.push({ place, top: top!, x: at.x, y: at.y, far: Math.hypot(...metresFrom(place.at, eye.at)), opacity: there === 1 ? 1 : Number(there.toFixed(2)) });
        else sign.style.visibility = 'hidden';
      }
      // whether houses stand before them: a few at a time, by turns, as many as a picture has time for
      if (eye.altitude != null) for (let n = 0, start = performance.now(); n < seenNow.length && performance.now() - start < 0.6; n++) {
        const { place, top, far } = seenNow[asking++ % seenNow.length];
        covered[far > 25 && map.behindHouses(eye.at, eye.altitude, place.at, top) ? 'add' : 'delete'](place.id);
      }
      // (down in a street, or among the roofs, the name of a far place would hang on the wall before one's eyes as if it were this house's)
      const inStreet = eye.height < 30, away = ({ place, far }: { place: Named; far: number }) => inStreet && far > 60 && covered.has(place.id) && !lit.has(place.id);
      if (look) {
        crowded.clear(); const dots: [number, number][] = [];
        // (what has just come goes before what one has seen already)
        const order = (it: { place: Named; far: number }) => it.far + (hidden.has(it.place.id) || covered.has(it.place.id) ? 1e5 : 0) - (lit.has(it.place.id) ? 2e5 : 0) + (it.place.name ? GIVES_WAY : 0);
        const over = (box: readonly number[]) => taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]), small: { place: Named; x: number; y: number }[] = [];
        // Changing data-dot affects layout. Finish all width reads before switching modes.
        const expand: HTMLButtonElement[] = [];
        for (const it of [...seenNow].sort((a, b) => order(a) - order(b))) {
          if (away(it)) continue;
          if (it.place.name && it.far > WRITTEN && !lit.has(it.place.id)) { small.push(it); continue; }
          const { place, x, y } = it, sign = signs.current.get(place.id)!, w = (sign.firstElementChild as HTMLElement).offsetWidth / 2 + 3, box: [number, number, number, number] = [x - w, y - (place.approximate || place.needsModel ? 74 : 58), x + w, y - 24];
          if (over(box)) small.push(it);
          else {
            taken.push(box);
            if (sign.hasAttribute('data-dot')) expand.push(sign);
          }
        }
        for (const sign of expand) sign.removeAttribute('data-dot');
        // those there is no room for are dots, and of two dots on one another the nearer one
        for (const { place, x, y } of small) {
          signs.current.get(place.id)!.toggleAttribute('data-dot', true);
          if (over([x - 8, y - 20, x + 8, y - 4]) || dots.some(([u, v]) => Math.hypot(u - x, v - y) < 17)) crowded.add(place.id); else dots.push([x, y]);
        }
      }
      for (const it of seenNow) {
        const { place, x, y } = it, sign = signs.current.get(place.id)!;
        sign.style.visibility = crowded.has(place.id) || away(it) ? 'hidden' : 'visible';
        sign.style.opacity = String(((hidden.has(place.id) || covered.has(place.id)) && !lit.has(place.id) ? 0.45 : 1) * it.opacity);
        sign.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    };
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (ready && eye.altitude != null && now - heard >= 50) {
        heard = now;
        const [east, north] = metresFrom(eye.at, FORUM);
        fountains.listen(years.fountainFlows(), east, eye.altitude, -north, eye.heading);
      }
      const held = (a: string, b: string) => (down.has(a) ? 1 : 0) - (down.has(b) ? 1 : 0);
      const axis = (n: number) => Math.max(-1, Math.min(1, n));
      if (eye.flight) { eye.glide(dt); eye.show(years, container.clientHeight); hang(now); return; }
      const turnBy = axis(held('KeyD', 'KeyA') + held('ArrowRight', 'ArrowLeft'));
      const forward = axis(held('KeyW', 'KeyS') + held('ArrowUp', 'ArrowDown'));
      eye.turn(turnBy, dt);
      const was = eye.at, wasAlt = eye.altitude;
      eye.fly(forward, held('KeyE', 'KeyQ'), down.has('ShiftLeft') || down.has('ShiftRight'), dt);
      eye.hold(years, was, wasAlt);
      eye.show(years, container.clientHeight);
      hang(now);
      if (!ready) {
        const map = years.front;
        let next = told, lost = false;
        try { next = map.placeShare(); } catch (error) { console.warn('[timeline]', error); lost = true; }
        if (Math.floor(next * 100) !== Math.floor(told * 100)) { told = next; setShare(next); }
        if (lost || map.farError || map.townError || patience.over(next, now, map.loadSteps, map.building)) setFailed(true);
        if (next >= 1) { ready = true; shown = namesOf(map, point, cards.current); setNames(shown); setCounts(map.ages); setTrustCounts(map.trustCounts); setShare(1); }
      }
    };
    frame = requestAnimationFrame(step);
    // Passage.foresee warms one adjacent year while the camera rests.

    let faceTimer = 0, faceGone = 0, timeHeld = false;
    const showFace = (from: number, to: number) => {
      timeHeld = true;
      clearTimeout(faceTimer); clearTimeout(faceGone);
      setFace({ from, to, out: false });
    };
    const hideFaceSoon = () => {
      timeHeld = false;
      clearTimeout(faceTimer); clearTimeout(faceGone);
      faceTimer = window.setTimeout(() => {
        setFace((it) => it && { ...it, out: true });
        faceGone = window.setTimeout(() => setFace(null), FADE_MS);
      }, 1000);
    };
    const later = (e: KeyboardEvent) => {
      if (e.code !== 'KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      e.preventDefault();
      const from = hour;
      hour = hourRef.current = (hour + (e.shiftKey ? 23 : 1)) % 24;
      years.setHour(hour);
      setHour(hour);
      showFace(from, hour);
    };
    const laterUp = (e: KeyboardEvent) => { if (e.code === 'KeyT' && timeHeld) hideFaceSoon(); };
    const away = () => { pending = null; drop(); setOpen(null); setHouse(null); setFolded(true); keep('folded', '1'); };
    const key = (e: KeyboardEvent) => {
      if (e.type === 'keyup') { down.delete(e.code); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (KEYS.has(e.code)) { e.preventDefault(); eye.flight = null; if (!e.repeat) away(); }
      down.add(e.code);
      if (e.repeat) return;
      if (e.code === 'KeyH') { if (ready) setUiHidden((off) => !off); return; }
      if (e.code === 'KeyK' || e.code === 'Escape') { if (ready && !ui.hidden && !ui.inert) setKeysShown((on) => !on); return; }
      const digit = /^Digit([0-9])$/.exec(e.code), { wish } = years.wishes, to = digit ? (Number(digit[1]) || 10) - 1 : e.code === 'BracketRight' ? wish + 1 : e.code === 'BracketLeft' ? wish - 1 : -1;
      if (ready && SNAPSHOTS[to]) years.ask(to);
    };
    let press: { id: number; x: number; y: number; at: number; dragging: boolean; overUi: boolean; mask: number } | null = null;
    const release = () => { press = null; container.style.cursor = ''; };
    const hold = (e: PointerEvent) => {
      if (!e.isPrimary || (e.button !== 0 && e.button !== 1)) return;
      const overUi = e.currentTarget === ui;
      const target = e.target as Element;
      if (overUi && (e.pointerType !== 'mouse' || e.button !== 0 || target.closest('input, select, textarea, [role="dialog"], [contenteditable]'))) return;
      // Keep ordinary clicks on their controls until the mouse actually moves.
      if (!overUi) container.setPointerCapture(e.pointerId);
      const middle = e.button === 1;
      if (middle) { e.preventDefault(); eye.flight = null; away(); container.style.cursor = 'grabbing'; }
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, dragging: middle, overUi, mask: middle ? 4 : 1 };
    };
    const turn = (e: PointerEvent) => {
      if (!press) {
        if (down.has('KeyW') && e.pointerType !== 'touch' && (e.movementX || e.movementY)) {
          eye.flight = null;
          dragLook(eye, e.movementX, e.movementY, container.clientHeight);
        }
        return;
      }
      if (e.pointerId !== press.id) return;
      // With multiple mouse buttons, pointerup only fires for the last release.
      if (e.pointerType === 'mouse' && !(e.buttons & press.mask)) {
        release();
        if (container.hasPointerCapture(e.pointerId)) container.releasePointerCapture(e.pointerId);
        return;
      }
      const dx = e.clientX - press.x, dy = e.clientY - press.y;
      if (!press.dragging) {
        if (e.pointerType === 'mouse' ? !dx && !dy : Math.hypot(dx, dy) <= 5) return;
        if (press.overUi) container.setPointerCapture(e.pointerId);
        press.dragging = true;
        eye.flight = null;
        away();
        container.style.cursor = 'grabbing';
      }
      dragLook(eye, dx, dy, container.clientHeight);
      press.x = e.clientX; press.y = e.clientY;
    };
    const lift = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      const click = !press.overUi && !press.dragging && Math.hypot(e.clientX - press.x, e.clientY - press.y) <= 5 && e.timeStamp - press.at <= 500;
      release();
      if (!click || ui.hidden || ui.inert) return;
      const box = container.getBoundingClientRect(), at = [e.clientX - box.left, e.clientY - box.top] as const;
      if (layerRef.current) {
        const its = layerRef.current === 'trust' ? years.visibleMap.evidenceAt(...at) : years.visibleMap.yearsAt(...at);
        setHouse(its);
        if (its) return;
      }
      const it = years.front.pick(...at);
      if (it) show(it.id, it.site, SNAPSHOTS[point].year, shown.find((p) => p.id === it.id));
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); eye.flight = null; away(); const was = eye.at, wasAlt = eye.altitude; eye.rise(-e.deltaY * (e.deltaMode === 1 ? 16 : 1) * Math.max(0.01, eye.height * 0.0012)); eye.hold(years, was, wasAlt); };
    const rest = () => { down.clear(); release(); if (timeHeld) hideFaceSoon(); };
    const hush = (e: Event) => { if ((e as MouseEvent).button === 1) e.preventDefault(); };
    window.addEventListener('keydown', later);
    window.addEventListener('keyup', laterUp);
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', key);
    window.addEventListener('blur', rest);
    container.addEventListener('pointerdown', hold);
    ui.addEventListener('pointerdown', hold, true);
    ui.addEventListener('pointermove', turn, true);
    ui.addEventListener('pointerup', lift, true);
    ui.addEventListener('pointercancel', rest, true);
    container.addEventListener('pointermove', turn);
    container.addEventListener('pointerup', lift);
    container.addEventListener('pointercancel', rest);
    container.addEventListener('lostpointercapture', release);
    container.addEventListener('mousedown', hush);
    container.addEventListener('auxclick', hush);
    container.addEventListener('wheel', wheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(faceTimer); clearTimeout(faceGone);
      window.removeEventListener('keydown', later);
      window.removeEventListener('keyup', laterUp);
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
      window.removeEventListener('blur', rest);
      container.removeEventListener('pointerdown', hold);
      ui.removeEventListener('pointerdown', hold, true);
      ui.removeEventListener('pointermove', turn, true);
      ui.removeEventListener('pointerup', lift, true);
      ui.removeEventListener('pointercancel', rest, true);
      container.removeEventListener('pointermove', turn);
      container.removeEventListener('pointerup', lift);
      container.removeEventListener('pointercancel', rest);
      container.removeEventListener('lostpointercapture', release);
      container.removeEventListener('mousedown', hush);
      container.removeEventListener('auxclick', hush);
      container.removeEventListener('wheel', wheel);
      delete window.__coimbra;
      passage.current = null;
      fountains.dispose();
      sound.current = null;
      years.remove();
    };
  }, [asked, drop, show, setFolded]);

  useEffect(() => { document.title = `${say(UI.title, lang)}`; }, [lang]);

  const ready = share >= 1, about = open && placeText(open.id), [place, time] = townAndTime(say(town.name, lang));
  const fold = () => { setFolded(!folded); keep('folded', folded ? '0' : '1'); };
  const detail = !!card || !!(open && about), beside = detail ? `calc(${THIRD} + 28px)` : undefined, third = { position: 'absolute', right: 16, top: 66, bottom: 16, width: THIRD } as const;
  const label = (i: number) => i === SNAPSHOTS.length - 1 ? say(UI.now, lang) : String(SNAPSHOTS[i].year);
  return <main className="cb-root" data-theme={theme} style={{ position: 'fixed', inset: 0, overflow: 'hidden', userSelect: 'none' }}>
    <style>{STYLE + PANEL_STYLE}</style>
    <div ref={host} style={{ position: 'absolute', inset: 0, touchAction: 'none' }} />
    <div ref={overlay} className="cb-overlay" hidden={uiHidden}>
    <div ref={markerLayer} hidden={!markersShown}>
      {names.map(({ id, name, called, trust, approximate, needsModel }) => <Name approximate={approximate} needsModel={needsModel} key={id} id={id} its={name ?? called} trust={trust} lang={lang} signs={signs} onOpen={onName} />)}
    </div>
    <Narration lang={lang} preference={voice} year={snapshot.year}>
    {/* the point of time, under it the ages of the houses, and at the foot the line of time: one below the other, however long they are */}
    <div className="cb-timeline" style={{ position: 'absolute', left: 16, top: 16, right: beside, bottom: 16, display: 'flex', flexDirection: 'column', gap: 10, pointerEvents: 'none' }}>
      <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
          <Panel of={snapshot.id} name={place} under={[...new Set([time, say(town.story.when, lang)])].filter(Boolean).join(' · ')} big level={1} lang={lang}
            onFold={fold} style={folded ? { flexShrink: 0 } : { minHeight: 150 }}
            story={`${say(town.name, lang)}. ${say(town.story.text, lang)} ${say(UI.certain, lang)}. ${say(town.note, lang)}`}>
            {!folded && <div key={snapshot.id} className="cb-come">
              {say(town.story.text, lang)}
              <div style={{ marginTop: 10, fontSize: 13, opacity: 0.8 }}><b>{say(UI.certain, lang)}.</b> {say(town.note, lang)}</div>
            </div>}
          </Panel>
        {ages && counts && <AgePanel counts={counts} shown={ages} house={typeof house === 'string' ? null : house} lang={lang} onShow={showHouses} onClose={() => showHouses(null)} />}
        {layer === 'trust' && trustCounts && <TrustPanel counts={trustCounts} year={snapshot.year} selected={typeof house === 'string' ? house : null} lang={lang} onClose={() => showHouses(null)} />}
        {lost && <div role="status" className="cb-paper cb-come" style={{ flex: 'none', padding: '7px 14px' }}>{say(UI.lost, lang)}</div>}
      </div>
      <div className="cb-tools" style={detail ? { marginRight: 0 } : undefined}>
        {trustCounts && <button type="button" className="cb-paper cb-button" aria-pressed={layer === 'trust'}
          onClick={(e) => { showHouses(layer === 'trust' ? null : 'trust'); e.currentTarget.blur(); }}>
          <span aria-hidden="true" style={{ display: 'inline-flex', gap: 3, marginRight: 7 }}>
            {LEVELS.map(level => <span key={level} style={{ width: 8, height: 8, borderRadius: '50%', background: TRUST_COLOURS[level] }} />)}
          </span>{say(UI.reliability, lang)}
        </button>}
        {counts && <button type="button" className="cb-paper cb-button" aria-pressed={!!ages}
          onClick={(e) => { showHouses(ages ? null : EPOCHS.map(() => true)); e.currentTarget.blur(); }}>{say(UI.ages, lang)}</button>}
        <button type="button" className="cb-paper cb-button"
          onClick={() => { setMarkersShown(!markersShown); keep('markers', markersShown ? '0' : '1'); }}>
          {say(markersShown ? UI.hideMarkers : UI.showMarkers, lang)}
        </button>
        {(making ?? missed) != null && <div role="status" className="cb-paper cb-come" style={{ marginLeft: 'auto', padding: '7px 14px' }}>
          {say(making != null ? UI.making : UI.missed, lang, { year: label((making ?? missed)!) })}
        </div>}
      </div>
      {/* the line of time: a point for every year, the one it shows filled */}
      <nav className="cb-paper" aria-label={say(UI.years, lang)} style={{ flex: 'none', padding: '8px 12px', display: 'flex', pointerEvents: 'auto' }}>
        {SNAPSHOTS.map((it, i) => <button key={it.id} type="button" aria-current={i === point ? 'date' : undefined} title={say(yearText(it.id, it.year).name, lang)} onClick={(e) => { if (ready) passage.current?.ask(i); e.currentTarget.blur(); }}
          style={{ flex: 1, position: 'relative', border: 0, padding: 0, background: 'none', color: 'inherit', font: `${i === point ? 600 : 400} clamp(11px, 3vw, 14px)/1.2 Georgia, serif`, cursor: 'pointer' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: i ? 0 : '50%', right: i < SNAPSHOTS.length - 1 ? 0 : '50%', top: 6, height: 2, background: 'var(--cb-line)' }} />
          <span aria-hidden="true" className={i === making ? 'cb-wait' : undefined} style={{ position: 'relative', display: 'block', width: 10, height: 10, margin: '0 auto 4px', borderRadius: 7, border: '2px solid var(--cb-accent)', background: i === point ? 'var(--cb-accent)' : 'var(--cb-solid)' }} />
          {label(i)}
        </button>)}
      </nav>
    </div>
    {face && <ClockFace year={snapshot.year} from={face.from} to={face.to} leaving={face.out} lang={lang} />}
    {ready && keysShown && <KeysPanel hour={clock(hour)} lang={lang} onClose={() => setKeysShown(false)} />}
    {card && <PlaceCard card={card} own={card.group ? PLACES_TEXT[touched] : undefined} needsModel={names.some((it) => it.id === card.id && it.needsModel && !it.gone)} year={snapshot.year} now={point === SNAPSHOTS.length - 1} lang={lang} onClose={drop} style={third} />}
    {open && about && <Panel of={open.id} name={say(about.name, lang)} under={say(TRUST[open.trust], lang)} underColor={TRUST_COLOR[open.trust]} lang={lang} onClose={() => setOpen(null)} style={third}
      story={`${say(about.name, lang)}. ${say(about.about, lang)} ${say(UI.today, lang)}. ${say(about.today, lang)}`}>
      <div>{say(about.about, lang)}</div>
      <div style={{ marginTop: 10 }}><b>{say(UI.today, lang)}.</b> {say(about.today, lang)}</div>
      <div style={{ marginTop: 10 }}><b>{say(UI.source, lang)}.</b> {open.source.url ? <a href={open.source.url} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>{open.source.text}</a> : open.source.text}</div>
    </Panel>}
    {ready && <Settings hidden={uiHidden} lang={lang} theme={theme} onTheme={(it) => { setTheme(it); keep('theme', it); }} onKeys={() => setKeysShown(true)}
      onVoice={(it) => { setVoice(it); keep('voice', it); }}
      waterSound={waterSound} onWaterSound={(on) => {
        sound.current?.setEnabled(on); setWaterSound(on); keep('fountainSound', on ? '1' : '0');
      }} />}
    </Narration>
    <MapSheet sheet={snapshot.sheet} lang={lang} hidden={detail || uiHidden} />
    </div>
    {!ready && <Loading lang={lang} share={share} blind={blind} failed={failed} />}
  </main>;
}
