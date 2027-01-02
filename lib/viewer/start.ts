import { CEILING, CITY, VIEWS } from '../../cities/active.ts';
import type { View } from '../../cities/places.ts';
import { clampTilt, EYE } from '../FreeEye.ts';
import { startView } from '../navigation.ts';
import { SNAPSHOTS } from '../snapshots.ts';

export const DEFAULT_HOUR = 16;
export type CameraState = Omit<View, 'id'> & { hour: number };

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
function coordinates(at: unknown): at is View['at'] {
  return (
    Array.isArray(at) && at.length === 2 && at.every(finite) && Math.abs(at[0]) <= 180 && Math.abs(at[1]) < 90
  );
}

function savedCamera(raw: string | null): CameraState | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (coordinates(value?.at) && [value.height, value.heading, value.tilt, value.hour].every(finite)) {
      return value;
    }
  } catch {
    /* A truncated session must not prevent startup. */
  }
  return null;
}

function fromUrl(params: URLSearchParams): CameraState {
  const view = startView(VIEWS, CITY.camera.initialView, params.get('view'));
  const number = (name: string, fallback: number) => {
    const raw = params.get(name)?.trim();
    return raw && finite(Number(raw)) ? Number(raw) : fallback;
  };
  const at = params
    .get('at')
    ?.split(',')
    .map((s) => (s.trim() ? Number(s) : NaN));
  return {
    at: coordinates(at) ? at : view.at,
    height: number('height', view.height),
    heading: number('heading', view.heading),
    tilt: number('tilt', view.tilt),
    hour: number('hour', DEFAULT_HOUR),
  };
}

export function startPoint(params: URLSearchParams) {
  const year = params.get('year') || CITY.presentEpoch;
  return Math.max(
    0,
    SNAPSHOTS.findIndex((it) => it.id === year || String(it.year) === year),
  );
}

export function startCamera(params: URLSearchParams, saved: string | null) {
  const back = savedCamera(saved);
  const { at, height, heading, tilt, hour } = back ?? fromUrl(params);
  return {
    at,
    height: Math.max(EYE, Math.min(CEILING, height)),
    heading: ((heading % 360) + 360) % 360,
    tilt: clampTilt(tilt),
    hour: ((Math.floor(hour) % 24) + 24) % 24,
    enter: !!back || params.get('enter') === '1',
  };
}
