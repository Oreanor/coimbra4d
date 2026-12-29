import assert from 'node:assert/strict';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { mapBytes } from '../lib/maps/stream.ts';

function chunks(...parts: Uint8Array[]) {
  return new Response(new ReadableStream({
    start(controller) {
      for (const part of parts) controller.enqueue(part);
      controller.close();
    },
  }));
}

test('map bytes accept raw and gzip bodies even with a split signature', async () => {
  const raw = Uint8Array.of(31, 1, 2, 3, 4);
  for (const bytes of [raw, gzipSync(raw)]) {
    const response = chunks(bytes.slice(0, 1), new Uint8Array(), bytes.slice(1, 2), bytes.slice(2));
    assert.deepEqual(await mapBytes(response, 'map'), raw);
  }
  for (const short of [new Uint8Array(), Uint8Array.of(31)]) {
    assert.deepEqual(await mapBytes(chunks(short), 'map'), short);
  }
});

test('map bytes reject HTTP failures, truncated gzip and interrupted downloads', async () => {
  await assert.rejects(mapBytes(new Response(null, { status: 404 }), 'plants'), /plants: 404/);
  await assert.rejects(mapBytes(chunks(gzipSync('map').slice(0, -4)), 'map'));
  const response = new Response(new ReadableStream({
    start(controller) { controller.enqueue(Uint8Array.of(1, 2)); },
    pull(controller) { controller.error(new Error('interrupted')); },
  }));
  await assert.rejects(mapBytes(response, 'map'), /interrupted/);
});
