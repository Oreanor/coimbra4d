import { unzlibSync } from 'three/addons/libs/fflate.module.js';
import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';

// Each foundry pattern is delta encoded in quarter millimetres. See
// scripts/town/camoes-lion.py, pack(). Only inflate the requested distance.
function decode(encoded: string) {
  const bytes = unzlibSync(Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0)));
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const read = (i: number) => data.getInt16(i*2, true);
  const n = read(0), nf = read(1), start = 3+n*3;
  const vertices: V3[] = [], indices = new Uint16Array(nf*3);
  let x=0, y=0, z=0;
  for (let i=3; i<n+3; i++) {
    x+=read(i); y+=read(i+n); z+=read(i+2*n);
    vertices.push(v3(x/4000, y/4000, z/4000));
  }
  let first = 0;
  for (let i=0; i<nf; i++) {
    first += read(start+i);
    indices[3*i] = first;
    indices[3*i+1] = first + read(start+nf+i);
    indices[3*i+2] = first + read(start+2*nf+i);
  }
  return { vertices, indices };
}

/** Multipart exports store one or more near meshes, followed by two complete
 * distance levels. Each near mesh keeps its own index range and decode cache. */
export function multipartCast(parts: readonly [string, ...string[], string, string]) {
  const main = bronze([parts[0], ...parts.slice(-2)]);
  const extra = parts.slice(1, -2).map(part => bronze([part]));
  return (kit: MeshKit, origin: V3, detail: Detail, material: string) => {
    main(kit, origin, detail, material);
    if (detail === 0) for (const draw of extra) draw(kit, origin, detail, material);
  };
}

/** The bare mesh of a cast, for a builder that sets it out by itself. */
export const mould = decode;

export function bronze(cast: readonly string[]) {
  const moulds: ReturnType<typeof decode>[] = [];
  return (kit: MeshKit, origin: V3, detail: Detail, material = 'bronze') => {
    function layer(index: number, colour: string) {
      const { vertices, indices } = moulds[index] ??= decode(cast[index]);
      kit.material = colour;
      const p = vertices.map(v => v.clone().add(origin));
      if (detail === 0) kit.smoothSurface(p, indices);
      else for (let i=0; i<indices.length; i+=3)
        kit.tri(p[indices[i]],p[indices[i+1]],p[indices[i+2]]);
    }
    layer(detail, material);
    if (detail === 0 && cast.length === 5) {
      layer(3, 'bronzeShadow');
      layer(4, material === 'bronzeWarm' ? 'bronzeWarmWorn' : 'bronzeWorn');
    }
  };
}
