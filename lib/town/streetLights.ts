import * as THREE from 'three';
import { worldTime, type SimpleLitUniforms } from '../../src/world3d/map/simpleLit.ts';
import { burner, flameGLSL, lightMap } from './lamplight.ts';
import { lantern, wiresOf } from './lanterns.ts';
import type { Lamp } from './lamps.ts';

const common = `
  uniform float uNight;
  uniform float uTime;
  uniform vec3 uCameraPos;
  ${flameGLSL}
`;

function fixture(glass: boolean, uniforms: THREE.ShaderMaterial['uniforms']) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: glass, depthWrite: !glass, side: THREE.DoubleSide, forceSinglePass: true,
    defines: glass ? { PANE: 1 } : {},
    vertexShader: `
      ${common}
      uniform float uKind;
      #ifndef PANE
        attribute vec4 tint;
      #endif
      varying vec4 vTint;
      varying vec3 vNormal, vAt, vLocal;
      varying float vLit;
      void main() {
        vec3 centre = instanceMatrix[3].xyz;
        vLit = burning(centre, uKind);
        vLocal = position;
        #ifndef PANE
          vTint = tint;
          if (tint.w > 0.5) {
            float sway = sin(uTime * 8.0 + centre.z + position.y * 22.0);
            vLocal.x += (vLit - 1.0 + (uKind == 3.0 ? 0.24 : 0.06) * sway) * max(0.0, position.y);
            vLocal.y *= max(0.6, vLit);
          }
        #else
          vTint = vec4(0.0);
        #endif
        mat4 pose = modelMatrix * instanceMatrix;
        vec4 at = pose * vec4(vLocal, 1.0);
        vAt = at.xyz;
        vNormal = mat3(pose) * normal;
        gl_Position = projectionMatrix * viewMatrix * at;
      }
    `,
    fragmentShader: `
      uniform vec3 uSun, uSunColor, uAmbient, uCameraPos;
      uniform float uKind;
      varying vec4 vTint;
      varying vec3 vNormal, vAt, vLocal;
      varying float vLit;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 eye = normalize(uCameraPos - vAt);
        float alpha = 1.0;
        #ifdef PANE
          float rim = pow(1.0 - abs(dot(n, eye)), 3.0);
          float spec = pow(max(dot(reflect(-eye, n), uSun), 0.0), 52.0);
          float shine = vLit * (1.0 - smoothstep(0.02, 0.38, abs(vLocal.y)));
          vec3 colour = vec3(0.45,0.64,0.81) * (uAmbient + 0.2) + uSunColor * spec + vec3(1.0,0.55,0.17) * shine;
          alpha = 0.12 + rim * 0.37 + shine * 0.22;
        #else
          if (vTint.w > 0.5 && vLit < 0.03) discard;
          vec3 light = uAmbient + uSunColor * 0.66 * max(0.0, dot(n,uSun));
          float d = length(vLocal);
          float warm = (0.22 + 0.78 * max(0.0, dot(n, -vLocal/max(0.01,d)))) / (0.08 + d*d);
          vec3 colour = vTint.rgb * (light + (uKind > 4.5 ? vec3(1.0,0.72,0.42) * 0.6 : vec3(1.0,0.36,0.06)) * warm * 0.48 * vLit);
          // milk glass: white by day, lit through at night
          if (vTint.w > 0.2 && vTint.w < 0.5) colour = mix(colour, vec3(1.9,1.55,1.06), vLit * 0.92);
          if (vTint.w > 0.5) {
            float core = 1.0 - smoothstep(0.01, 0.17, abs(vLocal.y));
            colour = mix(vec3(1.42,0.27,0.02), vec3(2.7,1.36,0.36), core) * vLit;
          }
        #endif
        gl_FragColor = linearToOutputTexel(vec4(colour, alpha));
      }
    `,
  });
}

// Soft, depth-tested cores remain visible when the wick is smaller than a pixel.
function glow(lights: Lamp[], uniforms: THREE.ShaderMaterial['uniforms']) {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(lights.flatMap(l => [l.x,l.y,l.z]),3));
  shape.setAttribute('kind', new THREE.Float32BufferAttribute(lights.map(l => burner[l.mount]),1));
  const paint = new THREE.ShaderMaterial({
    uniforms, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: `
      ${common}
      attribute float kind;
      varying float vLit, vWhite;
      void main() {
        vWhite = step(4.5, kind);
        vec4 at = modelMatrix * vec4(position,1.0);
        float d = length(at.xyz - uCameraPos);
        vLit = burning(position, kind) * (1.0 - smoothstep(350.0, 950.0, d));
        gl_Position = projectionMatrix * viewMatrix * at;
        gl_PointSize = clamp((kind < 2.5 ? 480.0 : 930.0) / max(1.0,d), 4.0, 190.0);
      }
    `,
    fragmentShader: `
      varying float vLit, vWhite;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float r = dot(p,p);
        float alpha = exp(-62.0*r) + 0.23 * exp(-5.3*r);
        gl_FragColor = vec4(mix(vec3(1.0,0.52,0.16), vec3(1.0,0.76,0.46), vWhite),alpha*vLit);
      }
    `,
  });
  const points = new THREE.Points(shape, paint);
  points.renderOrder = 2;
  return points;
}

export function streetLights(lights: Lamp[], paint: THREE.ShaderMaterial, sky: SimpleLitUniforms) {
  const { map, bounds } = lightMap(lights);
  paint.uniforms.uLamps.value = map;
  paint.uniforms.uLampBounds.value = bounds;
  const { uAmbient, uSun, uSunColor, uNight, uCameraPos } = sky;
  const uniforms = { uTime: worldTime, uLate: paint.uniforms.uLate, uAmbient, uSun, uSunColor, uNight, uCameraPos };
  const points = glow(lights, uniforms);
  const group = new THREE.Group();
  group.add(points);
  const drawn = lights.filter(l => !l.bare), batches = [...new Set(drawn.map(l => l.mount))].map(mount => {
    const models = lantern(mount), same = drawn.filter(l => l.mount === mount);
    const poses = same.map(l => new THREE.Matrix4().makeRotationY(Math.atan2(l.nx,l.nz)).setPosition(l.x,l.y,l.z));
    const meshes = [models.body,models.glass].flatMap((geometry,i) => {
      if (!geometry) return [];
      const material = fixture(i === 1, { ...uniforms, uKind: { value: burner[mount] } });
      const mesh = new THREE.InstancedMesh(geometry,material,same.length);
      mesh.frustumCulled = false;
      group.add(mesh);
      return [mesh];
    });
    return { meshes, poses };
  });
  // The wires that carry the lamps over the street go from wall to wall, each its own length.
  const tied = lights.filter(l => l.wire), wires = tied.length ? new THREE.InstancedMesh(wiresOf(tied), fixture(false, { ...uniforms, uKind: { value: 5 } }), 1) : undefined;
  if (wires) { wires.setMatrixAt(0, new THREE.Matrix4()); wires.frustumCulled = false; group.add(wires); }
  // Only draw the detailed ironwork close by. The lights on the ground and
  // the distant points remain, including in the view from the other bank.
  function choose(eye: THREE.Vector3) {
    for (const { meshes, poses } of batches) {
      let count = 0;
      for (const pose of poses) {
        const a = pose.elements;
        if ((a[12]-eye.x)**2 + (a[13]-eye.y)**2 + (a[14]-eye.z)**2 > 175**2) continue;
        for (const mesh of meshes) mesh.setMatrixAt(count, pose);
        count++;
      }
      for (const mesh of meshes) { mesh.count = count; mesh.instanceMatrix.needsUpdate = true; }
    }
  }
  function dispose() {
    group.removeFromParent();
    map.dispose();
    points.geometry.dispose(); points.material.dispose();
    if (wires) { wires.geometry.dispose(); (wires.material as THREE.Material).dispose(); wires.dispose(); }
    for (const { meshes } of batches) for (const mesh of meshes) {
      mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose();
    }
  }
  return { group, choose, dispose };
}
