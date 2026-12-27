import * as THREE from 'three';
import { worldTime, type SimpleLitUniforms } from '../../src/world3d/map/simpleLit.ts';
import { jetPoint, type Flow } from './flow.ts';

// One transparent draw per near square, in the same coordinates as the masonry.
// aFlow: kind (surface, stream, drop), phase in cycles, jet diameter, flight time.
export function fountainGeometry(flows: readonly Flow[]) {
  const pos: number[] = [], normals: number[] = [], uv: number[] = [], data: number[] = [], index: number[] = [];
  const up = new THREE.Vector3(0, 1, 0), sides = 8;
  for (const { from, to, spread, lift, width } of flows) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const fall = a.y - b.y + lift, duration = Math.sqrt(2 * fall / 9.81);
    const seed = Math.abs(b.x * 0.317 + b.z * 0.713 + b.y * 0.119) % 1;
    const vertex = (p: THREE.Vector3, n: THREE.Vector3, u: number, v: number, kind: number) => {
      pos.push(p.x, p.y, p.z); normals.push(n.x, n.y, n.z);
      uv.push(u, v); data.push(kind, seed, width, duration);
    };
    if (spread) {
      const base = pos.length / 3;
      for (const [x, z] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) {
        vertex(new THREE.Vector3(b.x + x * spread, b.y + 0.008, b.z + z * spread), up, x, z, 0);
      }
      index.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    if (!width) continue;

    // Equal intervals of flight time, so that the highlights accelerate with gravity.
    const axis = new THREE.Vector3(b.z - a.z, 0, a.x - b.x).normalize();
    if (!axis.lengthSq()) axis.x = 1;
    const steps = lift > 1 ? 32 : 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, centre = jetPoint(a, b, lift, t);
      const tangent = b.clone().sub(a).setY(lift - 2 * t * fall).normalize();
      const across = tangent.cross(axis), start = pos.length / 3;
      for (let j = 0; j < sides; j++) {
        const angle = j * 2 * Math.PI / sides;
        const n = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(across, Math.sin(angle));
        vertex(centre.clone().addScaledVector(n, width * (0.54 - 0.15 * t)), n, t, Math.cos(angle), 1);
        if (i) {
          const p = start + j, q = start + (j + 1) % sides;
          index.push(p - sides, q - sides, p, p, q - sides, q);
        }
      }
    }

    if (!spread) continue;
    // Six little octahedra. One phase for all the vertices of each droplet.
    for (let i = 0; i < 6; i++) {
      const start = pos.length / 3, angle = i * 2.4 + seed * 6.28, size = width * (0.112 + (i % 3) * 0.042);
      for (const [x, y, z] of [[1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, 0, 1], [0, 1, 0], [0, -1, 0]]) {
        const n = new THREE.Vector3(x, y, z);
        vertex(b.clone().addScaledVector(n, size), n, angle, i / 6, 2);
      }
      for (let j = 0; j < 4; j++) {
        const p = start + j, q = start + (j + 1) % 4;
        index.push(p, q, start + 4, q, p, start + 5);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aFlow', new THREE.Float32BufferAttribute(data, 4));
  geo.setIndex(index);
  geo.computeBoundingBox(); geo.boundingBox!.expandByScalar(0.16);
  geo.boundingSphere = geo.boundingBox!.getBoundingSphere(new THREE.Sphere());
  return geo;
}

export function fountainMaterial({ uAmbient, uSun, uSunColor, uCameraPos }: SimpleLitUniforms) {
  return new THREE.ShaderMaterial({
    name: 'Fountain water', transparent: true, depthWrite: false,
    uniforms: { uTime: worldTime, uAmbient, uSun, uSunColor, uCameraPos },
    vertexShader: `
      attribute vec4 aFlow;
      uniform float uTime;
      varying vec4 vFlow;
      varying vec2 vUV;
      varying vec3 vAt, vN;
      void main() {
        vec3 p = position;
        vFlow = aFlow;
        vUV = uv;
        if (aFlow.x > 1.5) {
          float speed = 3.8 + 0.67 * sin(uv.x);
          float t = fract(uTime * speed + aFlow.y + uv.y);
          p.y += 0.009 + 4.905 * t * (1.0 - t) / (speed * speed);
          float facing = uv.x + 0.84 * sin(floor(uTime * speed + aFlow.y + uv.y) * 2.4 + uv.x);
          p.xz += vec2(cos(facing), sin(facing)) * t * aFlow.z * 2.45;
        } else if (aFlow.x > 0.5) {
          float travel = uv.x * aFlow.w - uTime;
          p += normal * aFlow.z * (0.038 + 0.052 * uv.x) * sin(36.0 * travel + aFlow.y * 6.28);
        }
        vec4 at = modelMatrix * vec4(p, 1.0);
        vAt = at.xyz;
        vN = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * viewMatrix * at;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uAmbient, uSun, uSunColor, uCameraPos;
      varying vec4 vFlow;
      varying vec2 vUV;
      varying vec3 vAt, vN;
      void main() {
        vec3 light = uAmbient * 0.94 + uSunColor * 0.48;
        float phase = vFlow.y * 6.283185;
        vec3 color;
        float alpha;
        if (vFlow.x < 0.5) {
          float r = length(vUV);
          float flow = step(0.001, vFlow.z);
          float clock = uTime * mix(0.54, 1.48 + 0.095 * sin(phase), flow) + vFlow.y;
          float wobble = 0.009 * sin(13.0 * vUV.x + phase + 1.7 * uTime)
                       * cos(15.0 * vUV.y - 2.0 * uTime);
          float wave = (r + wobble) * 2.85 - clock;
          float aa = fwidth(wave);
          float d = abs(fract(wave + 0.5) - 0.5);
          float crest = 1.0 - smoothstep(0.018, 0.102 + aa, d);
          float trough = 1.0 - smoothstep(0.0, 0.135 + aa, abs(fract(wave + 0.65) - 0.5));
          float edge = (1.0 - smoothstep(0.52, 1.0, r)) * (1.0 - smoothstep(0.15, 0.62, aa));
          float foam = flow * (1.0 - smoothstep(0.025, 0.255 + wobble * 5.0, r))
                     * (0.83 + 0.17 * sin(clock * 19.0 + 34.0 * r));
          float glint = 0.82 + 0.18 * sin(8.0 * vUV.x + 4.0 * vUV.y + phase + 1.9 * uTime);
          color = mix(vec3(0.018, 0.065, 0.085), vec3(0.68, 0.91, 0.97), max(crest, foam));
          alpha = max(foam, edge * (0.51 * glint * crest + 0.34 * trough) * mix(0.63, 1.0, flow));
        } else if (vFlow.x < 1.5) {
          vec3 n = normalize(vN), eye = normalize(uCameraPos - vAt);
          float along = vUV.x * vFlow.w - uTime;
          float a = sin(29.0 * along + phase + vUV.y * 1.7);
          float b = sin(67.0 * along - phase + 2.4 * vUV.y + a);
          float sheen = pow(max(0.0, 0.55 * a + 0.45 * b), 3.0);
          float rim = pow(1.0 - abs(dot(n, eye)), 1.55);
          float spec = pow(max(0.0, dot(reflect(-eye, n), uSun)), 12.0);
          color = mix(vec3(0.19, 0.43, 0.54), vec3(0.83, 0.98, 1.0),
                      clamp(0.27 + 0.16 * a + 0.11 * b + rim + sheen + spec, 0.0, 1.0));
          alpha = 0.76 + 0.18 * rim + 0.06 * b;
        } else {
          color = vec3(0.76, 0.94, 1.0);
          alpha = 0.86;
        }
        gl_FragColor = linearToOutputTexel(vec4(color * light, alpha));
      }
    `,
  });
}
