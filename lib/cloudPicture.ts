/** The sky and its reflection must sample the same completed part of the panorama.
 * Sector: centre and safe half-width in turns, then the fade of the first columns.
 * A negative fresh value means the rest of the picture is still being written. */
export const CLOUD_PICTURE = /* glsl */ `
  uniform vec3 uCloudSector;
  vec4 cloudPicture(sampler2D currentMap, sampler2D previousMap, vec2 at, float fresh) {
    if (fresh >= 1.0) return textureLod(currentMap, at, 0.0);
    if (uCloudSector.z > 0.0) {
      float distanceFromCentre = abs(fract(at.x - uCloudSector.x + 0.5) - 0.5);
      float inside = smoothstep(0.0, 0.1, uCloudSector.y - distanceFromCentre);
      fresh = max(fresh, inside * uCloudSector.z);
    }
    if (fresh <= 0.0) return textureLod(previousMap, at, 0.0);
    vec4 c = textureLod(currentMap, at, 0.0);
    if (fresh >= 1.0) return c;
    return mix(textureLod(previousMap, at, 0.0), c, fresh);
  }
`;
