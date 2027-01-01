import * as THREE from 'three';
import { JUDGMENT_DAY } from './judgmentDay.ts';
import type { Lighting } from './lighting.ts';

type LitLayer = { id: string; scene?: THREE.Scene };

/** The lamps the layers bring along (the cars' sun, rim and fill), kept in step with the sky. */
export class LayerLights {
  /** each layer's lights, looked for again every two seconds (not a walk over every car each frame) */
  private found = new Map<THREE.Scene, { lights: THREE.Light[]; at: number }>();
  private rotation = new THREE.Matrix4();
  private dir = new THREE.Vector3();
  private tint = new THREE.Color();
  private neutral = new THREE.Color();

  private neutralize(color: THREE.Color, amount: number) {
    const luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
    color.lerp(this.neutral.setScalar(luminance), amount);
  }

  /** The car layer's own lights follow the sun: direction, colour and strength. */
  follow(layers: readonly LitLayer[], l: Lighting) {
    const now = performance.now();
    for (const layer of layers) {
      const scene = layer.scene!;
      const neutral = layer.id === 'vehicle' && !JUDGMENT_DAY.enabled ? l.night : 0;
      const moon = JUDGMENT_DAY.enabled ? THREE.MathUtils.smoothstep(l.night, 0.25, 1) : 0;
      this.rotation.extractRotation(scene.matrix).invert();
      let own = this.found.get(scene);
      if (!own || now - own.at > 2000) {
        const lights: THREE.Light[] = [];
        scene.traverse((object) => { if ((object as THREE.Light).isLight) lights.push(object as THREE.Light); });
        this.found.set(scene, own = { lights, at: now });
      }
      for (const light of own.lights) {
        light.userData.base ??= { intensity: light.intensity, color: light.color.clone() };
        const base = light.userData.base as { intensity: number; color: THREE.Color };
        if ((light as THREE.HemisphereLight).isHemisphereLight) {
          // Day stays as tuned. At night the fill follows the sky, with just enough left to read the body.
          light.intensity = base.intensity * (0.12 + 0.88 * l.level);
          // Judgment Day: a weaker fill still, the moon and the fires give the body its shape
          if (JUDGMENT_DAY.enabled) light.intensity *= 1 + (JUDGMENT_DAY.night.vehicleFill / 0.2 - 1) * l.night;
          this.tint.setRGB(l.ambient.r / 0.72, l.ambient.g / 0.73, l.ambient.b / 0.75);
          light.color.copy(base.color).multiply(this.tint);
          if (neutral) this.neutralize(light.color, neutral);
          continue;
        }
        if ((light as THREE.DirectionalLight).isDirectionalLight) {
          const dl = light as THREE.DirectionalLight;
          const strength = (l.sun.r + l.sun.g + l.sun.b) / 3 / 0.61;
          dl.intensity = base.intensity * Math.max(0.06, strength);
          const sunR = l.sun.r / 0.64, sunG = l.sun.g / 0.62, sunB = l.sun.b / 0.57;
          dl.color.setRGB(sunR, sunG, sunB).multiplyScalar(1 / Math.max(1, sunR, sunG, sunB));
          if (neutral) this.neutralize(dl.color, neutral);
          if (!dl.target.parent) scene.add(dl.target);
          dl.target.position.set(0, 0, 0);
          // the key light comes from the sun; the rim keeps its offset around it
          this.dir.copy(l.dir).applyMatrix4(this.rotation).normalize();
          if (dl.userData.rim === undefined) dl.userData.rim = dl.position.x < 0;
          // Keep the moon directional. The opposite side is mostly lit by nearby fires.
          if (moon) {
            const key = base.intensity * Math.max(l.sun.r, l.sun.g, l.sun.b);
            dl.intensity = THREE.MathUtils.lerp(dl.intensity, key * (dl.userData.rim ? JUDGMENT_DAY.night.rim : 1), moon);
            this.tint.set(JUDGMENT_DAY.moon.color);
            const peak = Math.max(0.001, this.tint.r, this.tint.g, this.tint.b);
            dl.color.lerp(this.tint.multiplyScalar(1 / peak), moon);
          }
          if (dl.userData.rim) this.dir.set(-this.dir.x, this.dir.y, -this.dir.z);
          dl.position.copy(this.dir).multiplyScalar(40);
        }
      }
    }
  }

}
