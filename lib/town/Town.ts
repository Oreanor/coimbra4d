import { Builder } from './squares.ts';
import { TownView } from './TownView.ts';

export { FROM, SIDE, type Help } from './TownView.ts';

/** The live editing entry point. Drawing is also synchronous for offline tools
 * and callers without workers. The production viewer imports TownView alone. */
export class Town extends TownView {
  constructor(...[town, uniforms, ground, help]: ConstructorParameters<typeof TownView>) {
    super(town, uniforms, ground, { ...help, builder: Builder });
  }
}
