import type { Dispatch, RefObject, SetStateAction } from 'react';
import { dragLook, steerLook } from '../../lib/mouseLook';
import type { FreeEye } from '../../lib/FreeEye';
import type { Passage } from '../../lib/passage/Passage';
import { SNAPSHOTS } from '../../lib/snapshots';
import type { Touched } from '../../lib/TownMap';
import type { HouseLayer, HouseEvidence } from '../../lib/town/trust';
import type { HouseAge } from '../../lib/town/ages';
import { HOUR_FACE_MS } from '../ClockFace';

export const FADE_MS = 260;
export type Face = { from: number; to: number; out: boolean };
type SetValue<T> = Dispatch<SetStateAction<T>>;
type Controls = {
  container: HTMLElement;
  ui: HTMLElement;
  eye: FreeEye;
  years: Passage;
  hourRef: RefObject<number>;
  layerRef: RefObject<HouseLayer>;
  isEntered: () => boolean;
  ready: () => boolean;
  setHour: SetValue<number>;
  setHouse: SetValue<HouseAge | HouseEvidence | null>;
  setFace: SetValue<Face | null>;
  setUiHidden: SetValue<boolean>;
  setKeysShown: SetValue<boolean>;
  away: () => void;
  choosePoint: (index: number) => void;
  touch: (it: Touched) => void;
};

const KEYS = new Set([
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'KeyE',
  'KeyQ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

export function bindControls({
  container,
  ui,
  eye,
  years,
  isEntered,
  ready,
  hourRef,
  layerRef,
  setHour,
  setHouse,
  setFace,
  setUiHidden,
  setKeysShown,
  away,
  choosePoint,
  touch,
}: Controls) {
  const down = new Set<string>();
  let faceTimer = 0,
    faceGone = 0,
    timeHeld = false;
  const showFace = (from: number, to: number) => {
    timeHeld = true;
    clearTimeout(faceTimer);
    clearTimeout(faceGone);
    setFace({ from, to, out: false });
  };
  const hideFaceSoon = () => {
    timeHeld = false;
    clearTimeout(faceTimer);
    clearTimeout(faceGone);
    faceTimer = window.setTimeout(() => {
      setFace((it) => it && { ...it, out: true });
      faceGone = window.setTimeout(() => setFace(null), FADE_MS);
    }, HOUR_FACE_MS);
  };
  const later = (e: KeyboardEvent) => {
    if (
      !isEntered() ||
      !ready() ||
      e.defaultPrevented ||
      e.code !== 'KeyT' ||
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement ||
      e.target instanceof HTMLTextAreaElement
    )
      return;
    e.preventDefault();
    const from = hourRef.current;
    const hour = (hourRef.current = (from + (e.shiftKey ? 23 : 1)) % 24);
    years.setHour(hour);
    setHour(hour);
    showFace(from, hour);
  };
  const laterUp = (e: KeyboardEvent) => {
    if (e.code === 'KeyT' && timeHeld) hideFaceSoon();
  };

  const key = (e: KeyboardEvent) => {
    if (e.type === 'keyup') {
      down.delete(e.code);
      return;
    }
    if (!isEntered() || !ready() || e.defaultPrevented) return;
    if (e.target instanceof Element && e.target.closest('input, select, textarea, [contenteditable]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (KEYS.has(e.code)) {
      e.preventDefault();
      eye.flight = null;
      if (!e.repeat) away();
    }
    down.add(e.code);
    if (e.repeat) return;
    if (e.code === 'KeyH') {
      setUiHidden((off) => !off);
      return;
    }
    if (e.code === 'KeyK' || e.code === 'Escape') {
      if (!ui.hidden && !ui.inert) setKeysShown((on) => !on);
      return;
    }
    const digit = /^Digit([0-9])$/.exec(e.code),
      { wish } = years.wishes,
      to = digit
        ? (Number(digit[1]) || 10) - 1
        : e.code === 'BracketRight'
          ? wish + 1
          : e.code === 'BracketLeft'
            ? wish - 1
            : -1;
    if (SNAPSHOTS[to]) choosePoint(to);
  };
  let press: {
    id: number;
    x: number;
    y: number;
    at: number;
    dragging: boolean;
    overUi: boolean;
    mask: number;
  } | null = null;
  const release = () => {
    press = null;
    container.style.cursor = '';
  };
  const hold = (e: PointerEvent) => {
    if (!ready() || !isEntered() || !e.isPrimary || (e.button !== 0 && e.button !== 1)) return;
    const overUi = e.currentTarget === ui;
    const target = e.target as Element;
    if (
      overUi &&
      (e.pointerType !== 'mouse' ||
        e.button !== 0 ||
        target.closest('input, select, textarea, [role="dialog"], [contenteditable]'))
    )
      return;
    // Keep ordinary clicks on their controls until the mouse actually moves.
    if (!overUi) container.setPointerCapture(e.pointerId);
    const middle = e.button === 1;
    if (middle) {
      e.preventDefault();
      eye.flight = null;
      away();
      container.style.cursor = 'grabbing';
    }
    press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      at: e.timeStamp,
      dragging: middle,
      overUi,
      mask: middle ? 4 : 1,
    };
  };
  const turn = (e: PointerEvent) => {
    if (!press) {
      if (down.has('KeyW') && e.pointerType !== 'touch' && (e.movementX || e.movementY)) {
        eye.flight = null;
        steerLook(eye, e.movementX, e.movementY, container.clientHeight);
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
    const dx = e.clientX - press.x,
      dy = e.clientY - press.y;
    if (!press.dragging) {
      if (Math.hypot(dx, dy) <= (e.pointerType === 'mouse' ? 3 : 5)) return;
      if (press.overUi) container.setPointerCapture(e.pointerId);
      press.dragging = true;
      eye.flight = null;
      away();
      container.style.cursor = 'grabbing';
    }
    dragLook(eye, dx, dy, container.clientHeight);
    press.x = e.clientX;
    press.y = e.clientY;
  };
  const lift = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    const click =
      !press.overUi &&
      !press.dragging &&
      Math.hypot(e.clientX - press.x, e.clientY - press.y) <= 5 &&
      e.timeStamp - press.at <= 500;
    release();
    if (!click || ui.hidden || ui.inert) return;
    const box = container.getBoundingClientRect(),
      at = [e.clientX - box.left, e.clientY - box.top] as const;
    if (layerRef.current) {
      const its =
        layerRef.current === 'trust'
          ? years.visibleMap.houseEvidenceAt(...at)
          : years.visibleMap.yearsAt(...at);
      setHouse(its);
      if (its) return;
    }
    const it = years.visibleMap.aim(...at);
    if (it) touch(it);
  };
  const wheel = (e: WheelEvent) => {
    if (!isEntered() || !ready() || e.ctrlKey) return;
    e.preventDefault();
    eye.flight = null;
    away();
    const was = eye.at,
      wasAlt = eye.altitude;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? container.clientHeight : 1;
    eye.rise(-e.deltaY * unit * Math.max(0.01, eye.height * 0.0012));
    eye.hold(years, was, wasAlt);
  };
  const rest = () => {
    down.clear();
    release();
    if (timeHeld) hideFaceSoon();
  };
  const hush = (e: Event) => {
    if ((e as MouseEvent).button === 1) e.preventDefault();
  };
  const controller = new AbortController();
  const { signal } = controller;
  const capture = { signal, capture: true };
  window.addEventListener('keydown', later, { signal });
  window.addEventListener('keyup', laterUp, { signal });
  window.addEventListener('keydown', key, { signal });
  window.addEventListener('keyup', key, { signal });
  window.addEventListener('blur', rest, { signal });
  container.addEventListener('pointerdown', hold, { signal });
  ui.addEventListener('pointerdown', hold, capture);
  ui.addEventListener('pointermove', turn, capture);
  ui.addEventListener('pointerup', lift, capture);
  ui.addEventListener('pointercancel', rest, capture);
  container.addEventListener('pointermove', turn, { signal });
  container.addEventListener('pointerup', lift, { signal });
  container.addEventListener('pointercancel', rest, { signal });
  container.addEventListener('lostpointercapture', release, { signal });
  container.addEventListener('mousedown', hush, { signal });
  container.addEventListener('auxclick', hush, { signal });
  container.addEventListener('wheel', wheel, { signal, passive: false });

  const held = (a: string, b: string) => Number(down.has(a)) - Number(down.has(b));
  const axis = (n: number) => Math.max(-1, Math.min(1, n));
  function step(dt: number) {
    if (eye.flight) eye.glide(dt);
    else {
      const turnBy = axis(held('KeyD', 'KeyA') + held('ArrowRight', 'ArrowLeft'));
      const forward = axis(held('KeyW', 'KeyS') + held('ArrowUp', 'ArrowDown'));
      eye.turn(turnBy, dt);
      const was = eye.at,
        wasAlt = eye.altitude;
      eye.fly(forward, held('KeyE', 'KeyQ'), down.has('ShiftLeft') || down.has('ShiftRight'), dt);
      eye.hold(years, was, wasAlt);
    }
    eye.show(years, container.clientHeight);
  }

  function dispose() {
    controller.abort();
    clearTimeout(faceTimer);
    clearTimeout(faceGone);
    release();
  }
  return { step, dispose };
}
