import type { Flow } from './flow.ts';

type Mix = { gain: number; pan: number; cutoff: number };
const REACH = 22;

/** East, height above sea level, south in town metres. Bearing is clockwise from north.
 * Add the energy of the impacts before panning one mono loop. Even the many drops
 * of the Sereia cascade need only one voice, and identical loops cannot interfere. */
export function fountainMix(flows: Iterable<Flow>, x: number, y: number, z: number, heading: number): Mix {
  const bearing = heading * Math.PI / 180, east = Math.cos(bearing), south = Math.sin(bearing);
  let power = 0, right = 0, distance = 0;
  for (const { from, to, width, spread } of flows) {
    if (!width || !spread) continue; // a still surface, or a step above the receiving pool
    const dx = to[0] - x, dy = to[1] - y, dz = to[2] - z;
    const r2 = dx * dx + dy * dy + dz * dz;
    if (r2 >= REACH * REACH) continue;
    const fade = 1 - r2 / (REACH * REACH);
    const strength = Math.min(2, width / 0.036) * Math.min(1.6, 0.6 + Math.max(0, from[1] - to[1]) * 0.5);
    const energy = strength * fade * fade / (1 + r2 / 5);
    power += energy;
    right += energy * (dx * east + dz * south) / Math.sqrt(1 + r2);
    distance += energy * Math.sqrt(r2);
  }
  if (!power) return { gain: 0, pan: 0, cutoff: 1200 };
  return {
    gain: Math.sqrt(power / (1 + power)),
    pan: 0.88 * right / power,
    cutoff: 1200 + 9600 / (1 + (distance / power / 8) ** 2),
  };
}

type Voice = { source: AudioBufferSourceNode; gain: GainNode; pan: StereoPannerNode; tone: BiquadFilterNode };

/** One per timeline, never one per preloaded map. No network request until a
 * running fountain is close enough, no new animation loop or audio worklet. */
export class FountainSound {
  private readonly url: string;
  private enabled: boolean;
  private context?: AudioContext;
  private voice?: Voice;
  private buffer?: AudioBuffer;
  private loading = false;
  private retryAt = 0;
  private readonly abort = new AbortController();

  constructor(url: string, enabled: boolean) {
    this.url = url;
    this.enabled = enabled;
    const options = { capture: true, signal: this.abort.signal };
    window.addEventListener('pointerdown', this.unlock, options);
    window.addEventListener('pointerup', this.unlock, options);
    window.addEventListener('keydown', this.unlock, options);
    document.addEventListener('visibilitychange', this.visibility, options);
    // The map can finish mounting after the first click, or be remounted in the same page.
    if (navigator.userActivation?.hasBeenActive) this.unlock();
  }

  private unlock = () => {
    if (!this.enabled || document.hidden || !window.AudioContext) return;
    try {
      this.context ??= new AudioContext();
      if (this.context.state !== 'running') void this.context.resume().catch(() => {});
    } catch { /* Audio may be disabled in the browser. The walk still works. */ }
  };

  private visibility = () => {
    if (!this.context) return;
    if (document.hidden) void this.context.suspend().catch(() => {});
    else if (this.enabled) this.unlock();
  };

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on) this.unlock();
    else this.stop();
  }

  private async load(ctx: AudioContext) {
    this.loading = true;
    try {
      const file = await fetch(this.url, { signal: this.abort.signal });
      if (!file.ok) throw new Error(String(file.status));
      const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
      if (!this.abort.signal.aborted) this.buffer = buffer;
    } catch {
      this.retryAt = performance.now() + 30000;
    } finally { this.loading = false; }
  }

  private start(ctx: AudioContext, buffer: AudioBuffer, mix: Mix) {
    const source = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), pan = ctx.createStereoPanner(), gain = ctx.createGain();
    source.buffer = buffer; source.loop = true;
    tone.type = 'lowpass'; tone.frequency.value = mix.cutoff; tone.Q.value = -3;
    gain.gain.value = 0; pan.pan.value = mix.pan;
    source.connect(tone).connect(pan).connect(gain).connect(ctx.destination);
    source.onended = () => { source.disconnect(); tone.disconnect(); pan.disconnect(); gain.disconnect(); };
    source.start(0, Math.random() * buffer.duration);
    return { source, tone, pan, gain };
  }

  listen(flows: Iterable<Flow>, x: number, y: number, z: number, heading: number) {
    const ctx = this.context;
    if (!this.enabled || !ctx || ctx.state !== 'running' || document.hidden) return;
    const mix = fountainMix(flows, x, y, z, heading);
    if (!mix.gain) { this.stop(); return; }
    if (!this.buffer) {
      if (!this.loading && performance.now() >= this.retryAt) void this.load(ctx);
      return;
    }
    const { gain, pan, tone } = this.voice ??= this.start(ctx, this.buffer, mix);
    const now = ctx.currentTime;
    gain.gain.setTargetAtTime(mix.gain, now, 0.105);
    pan.pan.setTargetAtTime(mix.pan, now, 0.065);
    tone.frequency.setTargetAtTime(mix.cutoff, now, 0.12);
  }

  private stop() {
    if (!this.context || !this.voice) return;
    const now = this.context.currentTime;
    this.voice.gain.gain.setTargetAtTime(0, now, 0.055);
    this.voice.source.stop(now + 0.4);
    this.voice = undefined;
  }

  dispose() {
    this.abort.abort();
    this.stop();
    void this.context?.close().catch(() => {});
    this.buffer = undefined;
    this.context = undefined;
  }
}
