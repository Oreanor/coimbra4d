import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Flow } from '../lib/town/flow.ts';
import { fountainMix } from '../lib/town/fountainSound.ts';

const jet: Flow = { from: [10, 4, 20], to: [10, 3, 20.5], width: 0.036, spread: 0.3, lift: 0 };

test('only running jets landing in water make sound', () => {
  for (const flows of [[], [{ ...jet, spread: 0 }], [{ ...jet, width: 0 }]]) {
    assert.equal(fountainMix(flows, 10, 3, 20, 0).gain, 0);
  }
  const one = fountainMix([jet], 10, 3, 20, 0);
  const many = fountainMix(Array(30).fill(jet), 10, 3, 20, 0);
  assert.ok(one.gain > 0 && one.gain < many.gain && many.gain < 1);
});

test('the approach brings out the high splashes and flying above the basin also fades them out', () => {
  const approach = [22, 21, 12, 4, 1, 0].map(d => fountainMix([jet], 10, 3, 20.5 - d, 0));
  assert.equal(approach[0].gain, 0);
  for (let i = 1; i < approach.length; i++) {
    assert.ok(approach[i].gain > approach[i - 1].gain);
    assert.ok(approach[i].cutoff > approach[i - 1].cutoff);
  }
  assert.equal(fountainMix([jet], 10, 25, 20.5, 0).gain, 0);
  assert.equal(fountainMix([jet], 10, 15, 20.5, 0).gain, approach[2].gain);
});

test('turning moves the sound from ear to ear without silencing jets behind the eye', () => {
  const [north, east, south, west] = [0, 90, 180, 270].map(h => fountainMix([jet], 8, 4, 20.5, h));
  assert.ok(north.pan > 0.5 && south.pan < -0.5);
  assert.ok(Math.abs(east.pan) < 1e-6 && Math.abs(west.pan) < 1e-6);
  assert.equal(east.gain, west.gain);
  const other: Flow = { ...jet, to: [6, 3, 20.5] };
  assert.equal(fountainMix([jet, other], 8, 4, 20.5, 0).pan, 0);
});

test('the mono loop has no discontinuity at its join', () => {
  const clip = readFileSync(new URL('../public/audio/fountain.wav', import.meta.url));
  const fmt = clip.indexOf('fmt ') + 8, data = clip.indexOf('data') + 8;
  assert.equal(clip.readUInt16LE(fmt), 1);
  assert.equal(clip.readUInt16LE(fmt + 2), 1);
  assert.equal(clip.readUInt16LE(fmt + 14), 16);
  const size = clip.readUInt32LE(data - 4);
  assert.equal(size, 14 * 2 * clip.readUInt32LE(fmt + 4));
  let energy = 0, differences = 0;
  for (let i = data; i < data + size; i += 2) {
    const sample = clip.readInt16LE(i);
    energy += sample * sample;
    if (i > data) differences += (sample - clip.readInt16LE(i - 2)) ** 2;
  }
  assert.ok(Math.sqrt(energy / (size / 2)) > 500);
  const seam = clip.readInt16LE(data) - clip.readInt16LE(data + size - 2);
  assert.ok(Math.abs(seam) < 5 * Math.sqrt(differences / (size / 2)));
});
