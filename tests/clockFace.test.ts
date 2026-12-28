import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';
import { YEARS } from '../lib/town/years.ts';

const pixels = (svg: string) => sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();

test('each timeline clock reassembles exactly like its 10:08 preview', async () => {
  for (const { year } of YEARS) {
    const source = readFileSync(new URL(`../public/clocks/${year}.svg`, import.meta.url), 'utf8');
    // Resolve the same fragments as ClockFace locally. The source also renders
    // on its own with the original 10:08 rotations outside the hand fragments.
    const assembled = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <defs>${source}</defs>
      <use href="#face"/>
      <use href="#hour" transform="rotate(304 256 256)"/>
      <use href="#minute" transform="rotate(48 256 256)"/>
      <use href="#cap"/>
    </svg>`;
    assert.ok((await pixels(source)).equals(await pixels(assembled)), `Misaligned clock for ${year}`);
  }
});
