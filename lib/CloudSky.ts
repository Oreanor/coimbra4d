import * as THREE from 'three';
import { CLOUD_PICTURE } from './cloudPicture.ts';
import { SKY_LIGHT, SKY_PLACE, skyUniforms } from '../src/world3d/map/shaders/skyLight.ts';
import type { Lighting } from '../src/world3d/map/lighting.ts';

// The clouds of the past do not move, so they can be worked out with all the care there is, once for each
// place of the sun: light going through heaps of real depth, step by step, onto a picture of the whole sky.
// A frame then only lays that picture over the sky, in the colours of the hour.

/** the picture: all round by from the horizon to overhead (finer near the horizon) */
const WIDE = 5120, HIGH = 1152, TILE = 128, NOISE = 128, COVER = 1024, COVER_REACH = 60_000;
const COLUMNS = WIDE / TILE, ROWS = HIGH / TILE;
const TILES = COLUMNS * ROWS;
// toward() normalizes every cached and requested direction. Empty slots have dot zero.
const SAME_LIGHT = Math.cos(0.02), STILL_LIGHT = Math.cos(0.0004);
/** the heaps' flat feet and their highest tops, m over the sea; and the veil far over them */
const LAYER = { foot: 1350, thick: 1500, veil: 8600 };

const PASS = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** Noise in a cube that repeats: r a billowing mass, g and b finer and finer billows, a slow waves. */
const NOISE_PASS = /* glsl */ `
  varying vec2 vUv;
  uniform float uSlice;
  vec3 hash3(vec3 p) {
    uvec3 q = uvec3(ivec3(p)) * uvec3(1597334673u, 3812015801u, 2798796415u);
    uint n = q.x ^ q.y ^ q.z;
    return vec3(n * uvec3(1597334673u, 3812015801u, 2798796415u)) / 4294967295.0;
  }
  float waves(vec3 p, float n) {
    p *= n;
    vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float v[8];
    for (int k = 0; k < 8; k++) { vec3 c = vec3(k & 1, (k >> 1) & 1, k >> 2); v[k] = dot(hash3(mod(i + c, n) + 7.0 * n) * 2.0 - 1.0, f - c); }
    return mix(mix(mix(v[0], v[1], u.x), mix(v[2], v[3], u.x), u.y), mix(mix(v[4], v[5], u.x), mix(v[6], v[7], u.x), u.y), u.z);
  }
  float cells(vec3 p, float n) {
    p *= n;
    vec3 i = floor(p), f = fract(p);
    float near = 1.0;
    for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec3 c = vec3(x, y, z), d = c + hash3(mod(i + c, n) + 3.0 * n) - f;
      near = min(near, dot(d, d));
    }
    return 1.0 - sqrt(near);
  }
  float billows(vec3 p, float n) { return cells(p, n) * 0.6 + cells(p, n * 2.0) * 0.27 + cells(p, n * 4.0) * 0.13; }
  void main() {
    vec3 p = vec3(vUv, uSlice);
    float w = waves(p, 4.0) + waves(p, 8.0) * 0.5 + waves(p, 16.0) * 0.25;
    float mass = clamp(w * 0.62 + 0.5, 0.0, 1.0), b = billows(p, 4.0);
    float slow = waves(p, 3.0) + waves(p, 6.0) * 0.45 + waves(p, 12.0) * 0.2;
    gl_FragColor = vec4(clamp(b + mass * (1.0 - b) - 0.12, 0.0, 1.0), billows(p, 7.0), billows(p, 14.0), clamp(slow * 0.72 + 0.5, 0.0, 1.0));
  }
`;

const COVER_PASS = /* glsl */ `
  precision highp sampler3D;
  varying vec2 vUv;
  uniform sampler3D uNoise;
  uniform vec3 uLight;
  // how much cloud stands over a place, 0 .. 1: single heaps in loose crowds, none before the sun (the land lies in its light)
  void main() {
    vec2 p = (vUv - 0.5) * ${(COVER_REACH * 2).toFixed(1)};
    float crowd = texture(uNoise, vec3(p / 31000.0, 0.31)).a, one = texture(uNoise, vec3(p.yx / 9300.0, 0.77)).a;
    float c = smoothstep(0.5, 0.86, one * 0.72 + crowd * 0.46 - 0.05);
    vec2 bare = uLight.xz / max(uLight.y, 0.12) * ${(LAYER.foot + 300).toFixed(1)};
    gl_FragColor = vec4(c * smoothstep(900.0, 2300.0, distance(p, bare)), 0.0, 0.0, 1.0);
  }
`;

const HEAPS = /* glsl */ `
  precision highp sampler3D;
  varying vec2 vUv;
  uniform sampler3D uNoise;
  uniform sampler2D uCover;
  uniform vec3 uLight;
  const float FOOT = ${LAYER.foot.toFixed(1)}, THICK = ${LAYER.thick.toFixed(1)}, VEIL = ${LAYER.veil.toFixed(1)}, EARTH = 6371000.0, EYE = 120.0;
  float remap(float v, float a, float b) { return clamp((v - a) / max(b - a, 0.0001), 0.0, 1.0); }
  float dense(vec3 p, bool fine) {
    float h = (p.y - FOOT) / THICK;
    if (h <= 0.0 || h >= 1.0) return 0.0;
    float c = textureLod(uCover, p.xz / 120000.0 + 0.5, 0.0).r;
    if (c <= 0.0) return 0.0;
    float top = 0.16 + 0.84 * c * c;
    if (h > top) return 0.0;
    // flat below, narrowing in heaps to the top
    float round = smoothstep(0.0, 0.045 + 0.03 * c, h) * (1.0 - pow(h / top, 1.7));
    vec4 n = texture(uNoise, p / 3300.0);
    float body = n.r * 0.75 + n.g * 0.25;
    float d = remap(body, 1.0 - c * round * 0.93, 1.0);
    if (d <= 0.0) return 0.0;
    if (fine) {
      vec4 m = texture(uNoise, p / 760.0 + 0.13), s = texture(uNoise, p / 210.0 + 0.41);
      // billowing above, torn into shreds at the foot
      float frill = m.g * 0.6 + m.b * 0.24 + s.g * 0.16;
      d = remap(d, (1.0 - mix(1.0 - frill, frill, smoothstep(0.02, 0.2, h))) * 0.42, 1.0);
    }
    return d * smoothstep(0.0, 0.25, h + 0.12);
  }
  float lobe(float c, float g) { float q = 1.0 + g * g - 2.0 * g * c; return (1.0 - g * g) / (q * sqrt(q)); }
  // sunlight that comes on to the eye from a place so deep in the cloud, also after many turns on its way
  float scattered(float deep, float c) {
    float sum = 0.0, a = 1.0, b = 1.0, g = 1.0;
    for (int i = 0; i < 5; i++) {
      sum += a * mix(lobe(c, 0.72 * g), lobe(c, -0.22 * g), 0.42) * exp(-deep * b);
      a *= 0.6; b *= 0.36; g *= 0.6;
    }
    return sum;
  }
  float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  float onto(float high, float rise) { float b = (EARTH + EYE) * rise, q = high - EYE; return -b + sqrt(b * b + q * (2.0 * (EARTH + EYE) + q)); }
  void main() {
    float turn = (vUv.x - 0.5) * 6.28318531, up = 1.5707963 * vUv.y * vUv.y, rise = sin(up), flat_ = cos(up);
    vec3 ray = vec3(cos(turn) * flat_, rise, sin(turn) * flat_);
    float from = onto(FOOT, rise), to = min(onto(FOOT + THICK, rise), from + 26000.0), toward = dot(ray, uLight);
    float open = 1.0, sun = 0.0, sky = 0.0, where = 0.0, weight = 0.0;
    float coarse = max(55.0, from * 0.007), t = from + coarse * grain(gl_FragCoord.xy), small = coarse * 0.3;
    bool inside = false;
    int empty = 0, step_ = 0;
    float lit = 0.0, over = 0.0;
    for (int i = 0; i < 260; i++) {
      if (t > to || open < 0.012 || from > 90000.0) break;
      vec3 p = vec3(ray.x * t, EYE + t * rise + t * t * flat_ * flat_ / (2.0 * EARTH), ray.z * t);
      if (!inside) {
        if (dense(p, false) > 0.0) { inside = true; empty = 0; step_ = 0; t = max(from, t - coarse); } else t += coarse;
        continue;
      }
      float d = dense(p, true);
      if (d > 0.0) {
        empty = 0;
        float h = (p.y - FOOT) / THICK;
        // (the light changes slower than the shape: asked for at every other step)
        if ((step_++ & 1) == 0) {
          float deep = dense(p + uLight * 14.0, true) * 28.0, reach = 62.0, at = 28.0;
          for (int k = 0; k < 4; k++) { deep += dense(p + uLight * (at + reach * 0.5), false) * reach * 0.8; at += reach; reach *= 1.9; }
          lit = scattered(deep * 0.055, toward);
          over = dense(p + vec3(0.0, 190.0, 0.0), false) * 1.8;
        }
        float taken = open * (1.0 - exp(-d * 0.055 * small));
        sun += taken * lit;
        // the sky's light from above, a little of the land's from below
        sky += taken * (0.3 + 0.7 * exp(-over * 1.7)) * (0.62 + 0.38 * smoothstep(0.0, 0.5, h));
        open -= taken; where += taken * t; weight += taken;
      } else if (++empty > 6) { inside = false; }
      t += small;
    }
    // the veil: drawn-out fibres of ice
    float far = onto(VEIL, rise);
    vec2 q = vec3(ray * far).xz * mat2(0.86, 0.51, -0.51, 0.86);
    q += (texture(uNoise, vec3(q / 41000.0, 0.13)).ar - 0.5) * 4200.0;
    float fibre = texture(uNoise, vec3(q.x / 60000.0, q.y / 11000.0, 0.52)).r * 0.55 + texture(uNoise, vec3(q.x / 21000.0, q.y / 3300.0, 0.21)).g * 0.45;
    float veil = smoothstep(0.52, 0.95, fibre) * smoothstep(0.47, 0.72, texture(uNoise, vec3(q / 70000.0, 0.9)).a) * 0.42 * smoothstep(0.03, 0.16, rise);
    sun += open * veil * (0.75 + 0.1 * lobe(toward, 0.7)); sky += open * veil * 0.8; where += open * veil * far * 0.7; weight += open * veil; open *= 1.0 - veil;
    float g = grain(gl_FragCoord.yx + 17.0) / 255.0;
    gl_FragColor = vec4(sqrt(min(sun * 0.125, 1.0)), sqrt(min(sky, 1.0)), sqrt(min(where / max(weight, 0.001) / 90000.0, 1.0)), 1.0 - open) + (g - 0.5 / 255.0) * step(0.002, 1.0 - open);
  }
`;

const VERTEX = /* glsl */ `
  ${SKY_PLACE}
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec3 ray = skyPlace(position);
    gl_Position = projectionMatrix * viewMatrix * vec4(uEye + ray * 1000.0, 1.0);
    gl_Position.z = skyDepth(ray) * gl_Position.w;
  }
`;
const FRAGMENT = /* glsl */ `
  ${CLOUD_PICTURE}
  uniform vec3 uFogColor;
  uniform sampler2D uNow;
  uniform sampler2D uBefore;
  uniform float uFresh;
  uniform vec3 uLit;
  uniform vec3 uShade;
  varying vec3 vDir;
  ${SKY_LIGHT}
  void main() {
    vec3 dir = normalize(vDir);
    float turn = atan(dir.z, dir.x) / 6.28318531 + 0.5, up = sqrt(max(asin(clamp(dir.y, 0.0, 1.0)), 0.0) / 1.5707963);
    vec2 at = vec2(turn, clamp(up, 0.0005, 0.9995));
    // (no smaller copies: at the seam behind the turn they would be asked for wrongly)
    vec4 c = cloudPicture(uNow, uBefore, at, uFresh);
    if (c.a < 0.004) discard;
    vec3 back = skyAt(dir);
    vec3 cloud = uLit * (c.r * c.r * 8.0) + uShade * (c.g * c.g);
    // far heaps go into the air as everything does
    float away = c.b * c.b * 90000.0, haze = 1.0 - exp(-away / 42000.0);
    cloud = mix(cloud, back * c.a, haze);
    // laid over what is there as if the sum were made of light, not of screen values; the stars go through what is thin
    vec4 sum = linearToOutputTexel(vec4(back * (1.0 - c.a) + cloud, 1.0)), bare = linearToOutputTexel(vec4(back, 1.0));
    gl_FragColor = vec4(sum.rgb - bare.rgb * (1.0 - c.a), c.a);
  }
`;

const picture = () => new THREE.WebGLRenderTarget(WIDE, HIGH, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });

export class CloudSky {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  /** the first picture is there */
  ready = false;
  private readonly noise = new THREE.WebGL3DRenderTarget(NOISE, NOISE, NOISE, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  /** the one shown, the one it comes after, and the one for the hour to come */
  private readonly pictures = [picture(), picture(), picture()];
  /** the light each is of */
  private readonly lights = this.pictures.map(() => new THREE.Vector3());
  private now = 0;
  private previous = -1;
  private fadingBack = false;
  private centre = 0;
  private readonly sector = new THREE.Vector3();
  /** being worked on, up to `tile` */
  private working = -1;
  private tile = TILES;
  private readonly cover = new THREE.WebGLRenderTarget(COVER, COVER, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  private readonly light = new THREE.Vector3();
  private readonly coming = new THREE.Vector3();
  private readonly asked = new THREE.Vector3();
  private readonly destination = new THREE.Vector3();
  private readonly previousGoal = new THREE.Vector3();
  private still = 0;
  private slices = 0;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.Camera();
  private readonly quad: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly noisePass = new THREE.ShaderMaterial({ name: 'CloudNoise', vertexShader: PASS, fragmentShader: NOISE_PASS, uniforms: { uSlice: { value: 0 } }, depthTest: false, depthWrite: false });
  private readonly heaps = new THREE.ShaderMaterial({ name: 'CloudHeaps', vertexShader: PASS, fragmentShader: HEAPS, uniforms: { uNoise: { value: this.noise.texture }, uCover: { value: this.cover.texture }, uLight: { value: this.light } }, depthTest: false, depthWrite: false });
  private readonly coverPass = new THREE.ShaderMaterial({ name: 'CloudCover', vertexShader: PASS, fragmentShader: COVER_PASS, uniforms: { uNoise: { value: this.noise.texture }, uLight: { value: this.light } }, depthTest: false, depthWrite: false });
  private last = 0;

  constructor() {
    this.noise.texture.wrapR = THREE.RepeatWrapping;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.noisePass);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    // half a ball, a little deeper than level
    const ball = new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2 + 0.01);
    this.mesh = new THREE.Mesh(ball, new THREE.ShaderMaterial({
      name: 'CloudSky', vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, premultipliedAlpha: true,
      uniforms: { ...skyUniforms, uFogColor: { value: new THREE.Color() }, uEye: { value: new THREE.Vector3() }, uSkyReach: { value: 1e5 }, uNow: { value: null }, uBefore: { value: null }, uFresh: { value: 1 }, uCloudSector: { value: this.sector }, uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() } },
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -18; // over the stars, as the engine's own
    this.mesh.visible = false;
  }

  /** how many maps have them */
  users = 0;
  /** The same clouds in the sky of another map. */
  twin() {
    const { mesh } = this, twin = new THREE.Mesh(mesh.geometry, mesh.material);
    twin.frustumCulled = false; twin.renderOrder = mesh.renderOrder; twin.visible = mesh.visible;
    return twin;
  }
  get startupPasses() { return [this.noisePass, this.coverPass, this.heaps]; }

  /** Fill the same targets while the terrain programs link. Leave the final
   * light check and the switch to the new picture to the first real frame. */
  prepareSky(renderer: THREE.WebGLRenderer, lighting: () => Lighting) {
    if (this.ready) return;
    if (this.slices === NOISE && this.working < 0) {
      if (this.lights.some(light => light.lengthSq() > 0)) return;
      CloudSky.toward(lighting(), this.asked);
      this.begin(this.asked);
    }
    this.work(renderer, 32);
  }

  /** (each map counts its metres from a place of its own) */
  seenFrom(eye: THREE.Vector3) { this.mesh.material.uniforms.uEye.value.copy(eye); }

  /** The light they are lit by: the sun's, and once that is well down the moon's. */
  private static toward(light: Lighting, out: THREE.Vector3) {
    out.copy(light.sunPos.altitude > -0.11 ? light.sunDir : light.moonDir);
    // (a light under the horizon still grazes them, up there)
    out.y = Math.max(out.y, 0.035);
    return out.normalize();
  }

  /** `calm`: nothing moves, there is time for the picture of the hour to come */
  update(renderer: THREE.WebGLRenderer, eye: THREE.Vector3, reach: number, light: Lighting, calm = true, hourLight?: Lighting, bearing = 0) {
    const now = performance.now(), dt = Math.min(0.1, (now - this.last) / 1000), u = this.mesh.material.uniforms;
    this.last = now;
    CloudSky.toward(light, this.asked);
    // Work on the selected hour while the clock rolls. Never bake each intermediate sun position.
    const goal = this.ready && hourLight ? CloudSky.toward(hourLight, this.destination) : this.asked;
    this.still = goal.dot(this.previousGoal) > STILL_LIGHT ? this.still + 1 : 0;
    this.previousGoal.copy(goal);
    if (this.still > 4 || !this.ready) this.see(goal, this.ready && !hourLight && this.still > 60 ? this.coming : null);
    // (what is waited for goes faster than what is only made ready)
    const asked = this.light.dot(goal) > SAME_LIGHT;
    if (this.slices < NOISE || this.working >= 0 && (asked || calm || !this.ready)) this.work(renderer, !this.ready ? 64 : asked ? 3 : 1, bearing);
    this.blend(dt / 1.6, asked);
    u.uEye.value.copy(eye);
    u.uSkyReach.value = reach;
    u.uFogColor.value.copy(light.sky);
    const { sunAbove: sun, night, moonFraction } = light, horizon = [light.sky.r ** 2.2, light.sky.g ** 2.2, light.sky.b ** 2.2], zenith = skyUniforms.uSkyZenith.value, day = 1 - night;
    u.uLit.value.setRGB(sun.r * 0.56 * day + 0.035 * night * moonFraction, sun.g * 0.55 * day + 0.05 * night * moonFraction, sun.b * 0.53 * day + 0.075 * night * moonFraction);
    u.uShade.value.setRGB(horizon[0] * 0.4 + zenith.r * 0.42 + 0.03 * day, horizon[1] * 0.4 + zenith.g * 0.38 + 0.02 * day, horizon[2] * 0.4 + zenith.b * 0.3);
  }

  /** Keep drawing even while waiting for the new light to settle on a still map. */
  get busy() {
    return !this.ready || this.working >= 0 || this.mesh.material.uniforms.uFresh.value < 1 ||
      !this.matches(this.now, this.asked);
  }

  /** The light of the hour to come: its picture is made ready while nothing happens. */
  foresee(light: Lighting) {
    CloudSky.toward(light, this.coming);
    this.still = 0; // (or it would be begun at once, over the one made ready for the hour now coming)
  }

  private matches(i: number, light: THREE.Vector3) {
    return this.lights[i].dot(light) > SAME_LIGHT;
  }

  /** Shows the picture for a light, or sets about it; after that the one for the light to come. */
  private see(light: THREE.Vector3, next: THREE.Vector3 | null) {
    const current = this.matches(this.now, light);
    const made = current ? -1 : this.pictures.findIndex((_, i) => i !== this.now && i !== this.working && this.matches(i, light));
    if (!current && made < 0) {
      if (this.working < 0 || !this.matches(this.working, light)) this.begin(light);
      return;
    }
    // A quick return to a cached hour can leave hundreds of obsolete tiles queued.
    if (this.working >= 0 && !this.matches(this.working, this.coming)) {
      this.lights[this.working].set(0, 0, 0);
      this.working = -1;
    }
    if (made >= 0) {
      // The clock may not have reached this light yet, even if its picture is cached.
      if (this.matches(made, this.asked)) this.show(made);
      return;
    }
    if (next && next.lengthSq() > 0 && this.working < 0 && !this.pictures.some((_, i) => this.matches(i, next))) this.begin(next);
  }
  private begin(light: THREE.Vector3) {
    // Keep the last complete hour even after its fade. Only the third slot is speculative.
    const free = this.working >= 0 ? this.working :
      this.pictures.findIndex((_, i) => i !== this.now && i !== this.previous);
    this.working = free; this.tile = 0;
    this.lights[free].copy(light); this.light.copy(light);
  }
  private show(i: number) {
    const u = this.mesh.material.uniforms;
    // On a return to the last hour, run the same blend backwards. Both the
    // full panorama and the already visible sector keep their current weights.
    if (u.uFresh.value >= 0 && u.uFresh.value < 1) {
      if (i === this.previous) {
        this.previous = this.now;
        this.now = i;
        this.fadingBack = !this.fadingBack;
      }
      // A third complete picture stays cached. see() picks it up after this blend.
      return;
    }
    this.fadingBack = false;
    if (u.uFresh.value >= 0 || u.uNow.value !== this.pictures[i].texture) this.sector.z = 0;
    this.previous = this.ready ? this.now : -1;
    u.uBefore.value = this.pictures[this.now].texture;
    u.uNow.value = this.pictures[i].texture;
    u.uFresh.value = this.ready ? 0 : 1;
    this.now = i;
    this.ready = this.mesh.visible = true;
  }

  /** During a partial reveal, now still names the last complete picture. Only
   * show() promotes the new one. Never interrupt a fade between complete skies. */
  private blend(step: number, requested: boolean) {
    const u = this.mesh.material.uniforms, fresh = u.uFresh;
    // Both texture slots are occupied. Finish within the first quarter of the
    // usual fade while the clock is already heading to a third hour.
    if (fresh.value >= 0 && fresh.value < 1 && !this.matches(this.now, this.previousGoal) &&
        !this.matches(this.previous, this.previousGoal)) step *= 4;
    if (this.fadingBack) {
      fresh.value = Math.max(0, fresh.value - step);
      this.sector.z = Math.max(0, this.sector.z - step);
      if (!fresh.value && !this.sector.z) {
        this.fadingBack = false;
        u.uNow.value = this.pictures[this.now].texture;
        fresh.value = 1;
      }
      return;
    }
    if (fresh.value >= 0 && fresh.value < 1) {
      fresh.value = Math.min(1, fresh.value + step);
      if (this.sector.z > 0) this.sector.z = Math.min(1, this.sector.z + step);
      if (fresh.value === 1) this.sector.z = 0;
      return;
    }
    // Both sides must be complete, including a texel for linear filtering.
    const pairs = this.tile / (2 * ROWS);
    if (this.ready && requested && this.still > 4 && this.working >= 0 && pairs >= 1 &&
        this.matches(this.working, this.asked) && !this.matches(this.now, this.asked)) {
      u.uBefore.value = this.pictures[this.now].texture;
      u.uNow.value = this.pictures[this.working].texture;
      fresh.value = -1;
      // Reveal one pair while the next is drawn, never beyond the last finished pair.
      const radius = Math.max(1, pairs - 1) / COLUMNS - 1 / WIDE;
      this.sector.set(this.centre / COLUMNS, radius, Math.min(1, this.sector.z + step));
    } else if (fresh.value < 0) {
      // Ease back during the existing five-frame wait for a new selection.
      if (this.still <= 4 && this.working >= 0 && this.sector.z > 0.2) {
        this.sector.z -= 0.2;
        return;
      }
      // The clock moved again. Drop the partial view before reusing its slot.
      u.uNow.value = this.pictures[this.now].texture;
      fresh.value = 1;
      this.sector.z = 0;
    }
  }

  /** So many pieces of the picture in hand. */
  private work(renderer: THREE.WebGLRenderer, tiles: number, bearing = 0) {
    const before = renderer.getRenderTarget(), clears = renderer.autoClear;
    renderer.autoClear = false;
    if (this.slices < NOISE) {
      // (room for all three at once: 23 MB more in the middle of a flight is a jerk)
      if (!this.slices) for (const it of this.pictures) renderer.initRenderTarget(it);
      this.quad.material = this.noisePass;
      for (let n = 0; n < 32 && this.slices < NOISE; n++, this.slices++) {
        this.noisePass.uniforms.uSlice.value = (this.slices + 0.5) / NOISE;
        renderer.setRenderTarget(this.noise, this.slices);
        renderer.render(this.scene, this.camera);
      }
    } else {
      const target = this.pictures[this.working];
      if (this.tile === 0) {
        // North is -Z (a quarter turn in the texture). Fix the order for this
        // picture so turning the camera cannot leave holes or repeat tiles.
        this.centre = THREE.MathUtils.euclideanModulo(Math.round((0.25 + bearing / 360) * COLUMNS), COLUMNS);
        this.quad.material = this.coverPass;
        renderer.setRenderTarget(this.cover);
        renderer.render(this.scene, this.camera);
      }
      this.quad.material = this.heaps;
      target.scissorTest = true;
      for (let n = 0; n < tiles && this.tile < TILES; n++, this.tile++) {
        const column = Math.floor(this.tile / ROWS);
        const offset = column % 2 ? -(column + 1) / 2 : column / 2;
        const x = (this.centre + offset + COLUMNS) % COLUMNS;
        target.scissor.set(x * TILE, this.tile % ROWS * TILE, TILE, TILE);
        renderer.setRenderTarget(target);
        renderer.render(this.scene, this.camera);
      }
      if (this.tile >= TILES) {
        const made = this.working;
        this.working = -1;
        // Startup preparation leaves the final light check to the first real frame.
        if (this.ready && this.still > 4 && this.matches(made, this.previousGoal) &&
            !this.matches(this.now, this.asked) && this.matches(made, this.asked)) this.show(made);
      }
    }
    renderer.setRenderTarget(before);
    renderer.autoClear = clears;
  }

  /** The graphics card has lost everything: all over again. */
  forget() {
    this.slices = 0; this.working = this.previous = -1;
    this.fadingBack = false;
    this.sector.z = 0;
    const u = this.mesh.material.uniforms;
    u.uNow.value = u.uBefore.value = null;
    u.uFresh.value = 1;
    for (const light of this.lights) light.set(0, 0, 0);
    this.ready = this.mesh.visible = false;
  }

  dispose() {
    for (const it of [...this.pictures, this.noise, this.cover, this.noisePass, this.coverPass, this.heaps, this.quad.geometry, this.mesh.geometry, this.mesh.material]) it.dispose();
  }
}
