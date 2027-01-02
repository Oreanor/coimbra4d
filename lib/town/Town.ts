import { lightsFor } from './lamps.ts';
import type { Solids } from './solids.ts';
import { Builder } from './squares.ts';
import { TownView, type Help as ViewHelp } from './TownView.ts';

export { FROM, SIDE } from './TownView.ts';
export type Help = Omit<ViewHelp, 'lights'> & { solids?: Solids | null; lights?: ViewHelp['lights'] };
type ViewArgs = ConstructorParameters<typeof TownView>;

/** The live editing entry point. Drawing is also synchronous for offline tools
 * and callers without workers. The production viewer imports TownView alone. */
export class Town extends TownView {
  constructor(town: ViewArgs[0], uniforms: ViewArgs[1], ground: ViewArgs[2], help: Help = {}) {
    const lights = help.lights ?? help.reader?.layout?.lights ?? lightsFor(town, ground, help.solids);
    super(town, uniforms, ground, { ...help, lights, builder: Builder });
  }
}
