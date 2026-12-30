import type { Builder } from './build.ts';

export const finishes = ['white', 'rough', 'wallDressed', 'wallRough', 'concrete', 'stoneOld', 'iron'] as const;
export type Finish = typeof finishes[number];
/** Metres in the model's frame. The anchor is at the middle of the front. */
export type Block = {
  bounds: readonly [left: number, back: number, right: number, front: number];
  base: number;
  top: number;
  material: Finish;
};

export const drawStructure: Builder = (kit, model, ground) => {
  for (const block of model.blocks!) {
    const [a, b, c, d] = block.bounds;
    const low = block.base || Math.min(0, ground(a, b), ground(c, b), ground(c, d), ground(a, d)) - .25;
    kit.material = block.material;
    kit.box((a + c) / 2, (b + d) / 2, low, block.top, (c - a) / 2, (d - b) / 2);
  }
};

export function extent(blocks: readonly Block[]): [number, number, number] {
  let w = 0, depth = 0, h = 0;
  for (const { bounds: [left, back, right], top } of blocks) {
    w = Math.max(w, -left * 2, right * 2);
    depth = Math.max(depth, -back);
    h = Math.max(h, top);
  }
  return [w, depth, h];
}
