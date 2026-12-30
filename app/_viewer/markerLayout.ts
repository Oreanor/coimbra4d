import { hiddenByLand, metresFrom, type FreeEye } from '../../lib/FreeEye';
import type { Passage } from '../../lib/passage/Passage';
import type { Named } from './names';

/** a mark farther off than this stays a dot, m: only the great names are written out from afar; and a near mark gives way to a name so much farther */
const WRITTEN = 260,
  GIVES_WAY = 120;
/** the names of what is new stay lit so long, ms */
const LIT = 5000;
const LOOK_INTERVAL = 250;
const OCCLUSION_BUDGET = 0.6;

/** Maintain one set of visibility caches per viewer, outside the React render cycle. */
export function markerLayout(
  container: HTMLElement,
  eye: FreeEye,
  years: Passage,
  signs: Map<string, HTMLButtonElement>,
) {
  const lit = new Map<string, number>();
  const heights = new Map<string, number>();
  const hidden = new Set<string>(),
    covered = new Set<string>(),
    crowded = new Set<string>();
  let hung = -1,
    asking = 0,
    looked = -Infinity;
  let previous = years.visibleMap;
  const invalidate = () => {
    looked = -Infinity;
  };

  function update(now: number, shown: Named[]) {
    if (previous !== years.visibleMap) {
      previous = years.visibleMap;
      heights.clear();
      hidden.clear();
      covered.clear();
      invalidate();
    }
    const look = now - looked > LOOK_INTERVAL,
      map = years.visibleMap;
    // (where they hang is taken from the picture on the screen: without a new one there is nothing to move)
    if (!look && map.pictures === hung && !years.running) return;
    hung = map.pictures;
    if (look) looked = now;
    const { clientWidth, clientHeight } = container;
    const seenNow: { place: Named; top: number; x: number; y: number; far: number; opacity: number }[] = [];
    const share = years.passed();
    for (const it of shown) {
      const sign = signs.get(it.id);
      if (!sign) continue;
      // the wave takes the old names with it and leaves the new ones lit
      const place = it.then && share > 0.5 ? it.then : it,
        there = it.gone ? 1 - share : it.fresh ? share : 1;
      if (it.fresh && share > 0.4 && !lit.has(it.id)) {
        lit.set(it.id, now);
        sign.dataset.lit = '';
      } else if (lit.has(it.id) && now - lit.get(it.id)! > LIT) {
        lit.delete(it.id);
        delete sign.dataset.lit;
      }
      if (there < 0.02) {
        sign.style.visibility = 'hidden';
        continue;
      }
      if (look && place.top == null) {
        const land = map.groundAt(place.at, null);
        if (land != null) heights.set(place.id, land + (place.up ?? 0));
      }
      const top = place.top ?? heights.get(place.id),
        at = top == null ? null : map.project(place.at, top);
      const seen = !!at && at.x > -200 && at.y > -60 && at.x < clientWidth + 200 && at.y < clientHeight + 60;
      if (look && seen && eye.altitude != null)
        hidden[
          hiddenByLand((q) => map.groundAt(q, null), eye.at, eye.altitude, place.at, top!) ? 'add' : 'delete'
        ](place.id);
      if (seen)
        seenNow.push({
          place,
          top: top!,
          x: at.x,
          y: at.y,
          far: Math.hypot(...metresFrom(place.at, eye.at)),
          opacity: there === 1 ? 1 : Number(there.toFixed(2)),
        });
      else sign.style.visibility = 'hidden';
    }
    // whether houses stand before them: a few at a time, by turns, as many as a picture has time for
    if (eye.altitude != null)
      for (
        let n = 0, start = performance.now();
        n < seenNow.length && performance.now() - start < OCCLUSION_BUDGET;
        n++
      ) {
        const { place, top, far } = seenNow[asking++ % seenNow.length];
        covered[far > 25 && map.behindHouses(eye.at, eye.altitude, place.at, top) ? 'add' : 'delete'](
          place.id,
        );
      }
    // (down in a street, or among the roofs, the name of a far place would hang on the wall before one's eyes as if it were this house's)
    const inStreet = eye.height < 30,
      away = ({ place, far }: { place: Named; far: number }) =>
        inStreet && far > 60 && covered.has(place.id) && !lit.has(place.id);
    if (look) {
      crowded.clear();
      const taken: [number, number, number, number][] = [];
      const dots: [number, number][] = [];
      // (what has just come goes before what one has seen already)
      const order = (it: { place: Named; far: number }) =>
        it.far +
        (hidden.has(it.place.id) || covered.has(it.place.id) ? 1e5 : 0) -
        (lit.has(it.place.id) ? 2e5 : 0) +
        (it.place.name ? GIVES_WAY : 0);
      const over = (box: readonly number[]) =>
          taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]),
        small: { place: Named; x: number; y: number }[] = [];
      // Changing data-dot affects layout. Finish all width reads before switching modes.
      const expand: HTMLButtonElement[] = [];
      for (const it of [...seenNow].sort((a, b) => order(a) - order(b))) {
        if (away(it)) continue;
        if (it.place.name && it.far > WRITTEN && !lit.has(it.place.id)) {
          small.push(it);
          continue;
        }
        const { place, x, y } = it,
          sign = signs.get(place.id)!,
          w = (sign.firstElementChild as HTMLElement).offsetWidth / 2 + 3,
          box: [number, number, number, number] = [
            x - w,
            y - (place.approximate || place.needsModel ? 74 : 58),
            x + w,
            y - 24,
          ];
        if (over(box)) small.push(it);
        else {
          taken.push(box);
          if (sign.hasAttribute('data-dot')) expand.push(sign);
        }
      }
      for (const sign of expand) sign.removeAttribute('data-dot');
      // those there is no room for are dots, and of two dots on one another the nearer one
      for (const { place, x, y } of small) {
        signs.get(place.id)!.toggleAttribute('data-dot', true);
        if (
          over([x - 8, y - 20, x + 8, y - 4]) ||
          dots.some(([u, v]) => (u - x) ** 2 + (v - y) ** 2 < 17 ** 2)
        )
          crowded.add(place.id);
        else dots.push([x, y]);
      }
    }
    for (const it of seenNow) {
      const { place, x, y } = it,
        sign = signs.get(place.id)!;
      if (crowded.has(place.id) || away(it)) {
        sign.style.visibility = 'hidden';
        continue;
      }
      sign.style.visibility = 'visible';
      sign.style.opacity = String(
        ((hidden.has(place.id) || covered.has(place.id)) && !lit.has(place.id) ? 0.45 : 1) * it.opacity,
      );
      sign.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  }
  return { update, invalidate };
}
