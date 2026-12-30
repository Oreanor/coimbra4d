import { CITY } from '../../cities/active';
import type { CameraState } from '../../lib/viewer/start';

/** What was chosen before, kept by the browser if it keeps anything. */
export const recall = (what: string) => {
  try {
    return localStorage.getItem(`${CITY.id}.${what}`);
  } catch {
    return null;
  }
};
export const keep = (what: string, value: string) => {
  try {
    localStorage.setItem(`${CITY.id}.${what}`, value);
  } catch {
    /* for this visit only */
  }
};

/** Where one was when the page is loaded again for another level of graphics (sessionStorage, until it is open again). */
const BACK = `${CITY.id}.back`;
export function rememberCamera(state: CameraState) {
  try {
    sessionStorage.setItem(BACK, JSON.stringify(state));
  } catch {
    /* Storage is optional. */
  }
}
export function cameraSession() {
  try {
    return sessionStorage.getItem(BACK);
  } catch {
    return null;
  }
}
export const goneBack = () => {
  try {
    sessionStorage.removeItem(BACK);
  } catch {
    /* nothing was kept */
  }
};
