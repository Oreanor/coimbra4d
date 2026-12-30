import test from 'node:test';
import assert from 'node:assert/strict';
import { FrameRing, PerfMonitor, instrument, benchmark } from '../src/world3d/perf/PerfMonitor.ts';

test('frame percentiles forget hidden time and drop the oldest interval when full', () => {
  const ring = new FrameRing(3);
  assert.equal(ring.stats(), null);
  for (const time of [10, 300, 310, 350]) ring.frame(time);
  ring.frame(2000, true);
  assert.equal(ring.frame(3000), 0);
  ring.frame(3020);
  assert.deepEqual(ring.stats(), { count: 3, p50: 20, p95: 40, p99: 40, over33: 1 });
  ring.pause();
  assert.equal(ring.frame(9000), 0);
  assert.equal(ring.size, 3);
});

test('draw calls count instances and primitive types once, excluding benchmark work', (t) => {
  let now = 0;
  t.mock.method(performance, 'now', () => now);
  const multi = { multiDrawElementsWEBGL: t.mock.fn() };
  const gl = {
    getExtension: () => multi,
    drawArrays() {},
    drawElements() {},
    drawRangeElements() {},
    drawArraysInstanced() {},
    drawElementsInstanced() {},
    readPixels() {
      now += 4;
    },
  };
  const counters = instrument(gl);
  assert.equal(instrument(gl), counters);
  gl.drawArrays(4, 0, 6);
  gl.drawElements(5, 6);
  gl.drawRangeElements(6, 0, 6, 6);
  gl.drawArraysInstanced(4, 0, 3, 5);
  gl.drawElementsInstanced(4, 6, 0, 0, 3);
  gl.drawArrays(0, 0, 500);
  assert.deepEqual(counters, { calls: 6, triangles: 21, instances: 12 });
  multi.multiDrawElementsWEBGL(4, new Int32Array([6, 9]), 0, 0, new Int32Array(2), 0, 2);
  assert.equal(counters.triangles, 26);
  const before = { ...counters };
  assert.deepEqual(
    benchmark(gl, () => gl.drawArrays(4, 0, 300), 10),
    { frames: 10, avgMs: 4, p95Ms: 4, potentialFps: 250 },
  );
  assert.deepEqual(counters, before);
});

test('monitor measures rendered frames, rejects disjoint GPU timings and frees queries', (t) => {
  let tick,
    disjoint = false;
  globalThis.requestAnimationFrame = (fn) => {
    tick = fn;
    return 42;
  };
  globalThis.cancelAnimationFrame = t.mock.fn();
  t.after(() => {
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
  });
  const gl = {
    getExtension: (name) => (name.includes('timer') ? { TIME_ELAPSED_EXT: 1, GPU_DISJOINT_EXT: 2 } : null),
    QUERY_RESULT_AVAILABLE: 3,
    QUERY_RESULT: 4,
    getParameter: () => disjoint,
    getQueryParameter: (_, key) => (key === 3 ? true : 3e6),
    createQuery: () => ({}),
    beginQuery() {},
    endQuery() {},
    deleteQuery: t.mock.fn(),
    drawArrays() {},
  };
  const report = t.mock.fn();
  const monitor = new PerfMonitor(gl, report, 100);
  const scene = { renderScale: 1, format: 'rgba', samples: 1, passes: 2, bloom: false };
  monitor.reportScene(scene);
  tick(100);
  for (const time of [150, 200]) {
    monitor.beginGpu();
    gl.drawArrays(4, 0, 6);
    monitor.endGpu();
    monitor.reportCpu(time === 150 ? 5 : 7);
    monitor.reportStages({ prepare: time === 150 ? 3 : 1 });
    monitor.reportFrame(time);
    tick(time);
  }
  assert.equal(report.mock.callCount(), 1);
  const sample = monitor.latest;
  assert.equal(sample.fps, 20);
  assert.equal(sample.cpuMs, 6);
  assert.equal(sample.gpuMs, 3);
  assert.equal(sample.worstMs, 50);
  assert.equal(sample.triangles, 2);
  assert.deepEqual(sample.stages, { prepare: 3 });
  assert.deepEqual(sample.scene, scene);
  monitor.resumeAfterBenchmark();
  disjoint = true;
  tick(600);
  monitor.beginGpu();
  monitor.endGpu();
  monitor.reportFrame(700);
  tick(700);
  assert.equal(monitor.latest.gpuMs, -1);
  monitor.dispose();
  assert.equal(gl.deleteQuery.mock.callCount(), 3);
  assert.deepEqual(cancelAnimationFrame.mock.calls[0].arguments, [42]);
});
