import * as THREE from 'three';
import catalogue from '../../data/stars.json' with { type: 'json' };
import { GALACTIC, skyTurn } from '../../src/world3d/map/stars.ts';

const DEG = Math.PI / 180;
const ARCSEC = DEG / 3600;

/** J2000 to the mean equator of the snapshot. Lieske et al. (1977), IAU 1976. */
export function precession(years: number) {
  const t = years / 100;
  const zeta = ARCSEC * t * (2306.2181 + t * (0.30188 + t * 0.017998));
  const z = ARCSEC * t * (2306.2181 + t * (1.09468 + t * 0.018203));
  const theta = ARCSEC * t * (2004.3109 - t * (0.42665 + t * 0.041833));
  const rotation = new THREE.Matrix4().makeRotationZ(z)
    .multiply(new THREE.Matrix4().makeRotationY(-theta))
    .multiply(new THREE.Matrix4().makeRotationZ(zeta));
  return new THREE.Matrix3().setFromMatrix4(rotation);
}

/** Local mean sidereal angle, UT approximated by UTC. */
export function sidereal(date: Date, longitude: number) {
  const days = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const t = days / 36525;
  return ((280.46061837 + 360.98564736629 * days + t * t * (0.000387933 - t / 38710000) + longitude) % 360) * DEG;
}

/** Replace the engine's illustrative field once per date. HYG's east motion already includes cos(dec). */
export function fillStars(geometry: THREE.BufferGeometry, years: number) {
  const data = catalogue.stars, n = data.length / 6;
  const positions = new Float32Array(3 * n), magnitudes = new Float32Array(n), colours = new Float32Array(3 * n);
  const v = new THREE.Vector3();
  for (let i = 0, k = 0; i < n; i++, k += 6) {
    const ra = data[k] * DEG / 1e4, dec = data[k + 1] * DEG / 1e4;
    const x = Math.cos(ra), y = Math.sin(ra), c = Math.cos(dec), s = Math.sin(dec);
    const east = years * data[k + 4] * ARCSEC / 1000, north = years * data[k + 5] * ARCSEC / 1000;
    v.set(x * (c - s * north) - y * east, y * (c - s * north) + x * east, s + c * north).normalize().toArray(positions, 3 * i);
    magnitudes[i] = data[k + 2] / 100;
    // B−V, from blue-white to warm orange. Keep the engine's linear brightness range.
    const warmth = THREE.MathUtils.clamp((data[k + 3] + 20) / 190, 0, 1);
    colours.set([0.72 + 0.5 * Math.min(1, warmth * 1.6), 0.84 + 0.12 * warmth - 0.2 * Math.max(0, warmth - 0.5), 1.18 - 0.78 * warmth], 3 * i);
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aMagnitude', new THREE.BufferAttribute(magnitudes, 1));
  geometry.setAttribute('aTint', new THREE.BufferAttribute(colours, 3));
}

const J2000 = Date.UTC(2000, 0, 1, 12);

/** One turn for the stars and the Milky Way, on the same date as the sun and moon. */
export function snapshotStars(stars: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>, dome: THREE.ShaderMaterial) {
  let epochDay = NaN;
  let epoch = new THREE.Matrix3();
  const turn: THREE.Matrix3 = stars.material.uniforms.uTurn.value;
  const galactic: THREE.Matrix3 = dome.uniforms.uGalactic.value;
  const inverse = new THREE.Matrix3();
  return (date: Date, [lng, lat]: readonly [number, number]) => {
    const day = Math.floor(date.getTime() / 86400000);
    if (day !== epochDay) {
      epochDay = day;
      const years = (day + 0.5 - J2000 / 86400000) / 365.25;
      epoch = precession(years);
      fillStars(stars.geometry, years);
    }
    skyTurn(sidereal(date, lng), lat * DEG, turn).multiply(epoch);
    galactic.copy(GALACTIC).multiply(inverse.copy(turn).transpose());
  };
}
