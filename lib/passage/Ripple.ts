import * as THREE from 'three';
import { WAVES } from './water.ts';

// One pass over two pictures from the same eye, one of each year: both sway as a reflection does in water that has been nudged (water.ts), and the
// one fades into the other. Nothing else: no light, no dust, no noise.

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const f = (x: number) => x.toFixed(5);
const FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uOld, uNew;
  uniform float uSeconds, uAge, uStir, uFresh, uAspect;
  void main() {
    vec2 at = vUv, half1 = vUv * 3.14159265;
    if (uStir > 0.0) {
      vec2 slope = vec2(0.0);
      float s;
      ${WAVES.map(({ across, up, high, quick, dies }) => `s = ${f(high)} * cos(${f(quick)} * uSeconds) * exp(-${f(dies)} * uAge);
      slope += s * vec2(sin(${f(across)} * half1.x) * cos(${f(up)} * half1.y), cos(${f(across)} * half1.x) * sin(${f(up)} * half1.y));`).join('\n      ')}
      // (a reflection is drawn out up and down more than to the sides)
      at += slope * uStir * vec2(0.8 / uAspect, 1.25);
    }
    vec3 color = uFresh <= 0.0 ? texture2D(uOld, at).rgb : uFresh >= 1.0 ? texture2D(uNew, at).rgb : mix(texture2D(uOld, at).rgb, texture2D(uNew, at).rgb, uFresh);
    gl_FragColor = vec4(color, 1.0);
  }
`;

export class Ripple {
  readonly old = target();
  readonly fresh = target();
  private readonly uniforms = { uOld: { value: this.old.texture }, uNew: { value: this.fresh.texture }, uSeconds: { value: 0 }, uAge: { value: 0 }, uStir: { value: 0 }, uFresh: { value: 0 }, uAspect: { value: 1.6 } };
  private readonly pass = new THREE.ShaderMaterial({ name: 'Ripple', vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: this.uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  private readonly quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.pass);
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.Camera();

  constructor() {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  /** The two pictures are as big as the page's own. */
  fit(renderer: THREE.WebGLRenderer) {
    const { x, y } = renderer.getDrawingBufferSize(new THREE.Vector2());
    for (const it of [this.old, this.fresh]) { if (it.width !== x || it.height !== y) it.setSize(x, y); renderer.initRenderTarget(it); }
    this.uniforms.uAspect.value = x / y;
  }
  /** The pass's shader, and when it is made. */
  shaders(renderer: THREE.WebGLRenderer) {
    let properties = renderer.properties;
    const compile = () => {
      const bound = renderer.getRenderTarget();
      properties = renderer.properties;
      try {
        renderer.setRenderTarget(null);
        renderer.compile(this.scene, this.camera);
        return (properties.get(this.pass) as { currentProgram?: { isReady(): boolean } }).currentProgram;
      } finally {
        renderer.setRenderTarget(bound);
      }
    };
    let current = compile();
    return () => {
      if (properties !== renderer.properties) current = compile();
      return current?.isReady() ?? false;
    };
  }
  /** Both pictures as one, onto the page: so many seconds after the nudge, its waves so old, the water still so lively, so much of the new year. */
  draw(renderer: THREE.WebGLRenderer, seconds: number, age: number, stir: number, fresh: number) {
    const u = this.uniforms, clears = renderer.autoClear;
    u.uSeconds.value = seconds; u.uAge.value = age; u.uStir.value = stir; u.uFresh.value = fresh;
    renderer.autoClear = false;
    renderer.setRenderTarget(null);
    renderer.render(this.scene, this.camera);
    renderer.autoClear = clears;
  }

  /** It is over: the room of its pictures is given back, its shader stays for the next. */
  rest() { this.old.dispose(); this.fresh.dispose(); }
  dispose() { for (const it of [this.old, this.fresh, this.pass, this.quad.geometry]) it.dispose(); }
}

function target() { return new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); }
