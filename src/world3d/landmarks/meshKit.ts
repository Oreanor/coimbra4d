import * as THREE from 'three';

// Small solid-modelling kit for the landmark models: beams, tubes, slabs, square rings and
// lathed shapes, gathered per material into flat-shaded triangle soups (the clean faceted look
// of the game's props). Every face is wound to face out, so the models draw one-sided.

export type V3 = THREE.Vector3;
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const ab = new THREE.Vector3(), ac = new THREE.Vector3(), nn = new THREE.Vector3();

export class MeshKit {
  /** per material: x, y, z and the normal of each vertex. For tests to read, only the kit writes it. */
  readonly parts = new Map<string, number[]>();
  /** per material: each vertex's rise with the ground (the iGround attribute), once any is set */
  private lifts = new Map<string, number[]>();
  /** the material later faces go to */
  material = 'default';
  /**
   * How far later vertices rise with the relief over the model's own ground (simpleLit adds
   * iGround × relief): a number for a rigid part, a function of x, z for one that follows the
   * ground, null for none.
   */
  lift: number | ((x: number, z: number) => number) | null = null;

  /**
   * While set, every flat face passes through it first: the convex pieces of a triangle to keep, or
   * null for all of it. Walls are cut so under the roof that comes down over them.
   */
  trim: ((a: V3, b: V3, c: V3) => V3[][] | null) | null = null;

  /** While set, the corners of a flat face take their normals from here: a bent surface of few faces. */
  bend: ((p: V3) => V3) | null = null;

  private out() {
    let list = this.parts.get(this.material);
    if (!list) this.parts.set(this.material, list = []);
    return list;
  }

  /** A triangle; `out` (a direction) flips it to face that way. */
  tri(a: V3, b: V3, c: V3, out?: V3) {
    ab.subVectors(b, a); ac.subVectors(c, a); nn.crossVectors(ab, ac);
    if (nn.lengthSq() < 1e-12) return;
    if (out && nn.dot(out) < 0) { const t = b; b = c; c = t; nn.negate(); }
    nn.normalize();
    const pieces = this.trim?.(a, b, c);
    const emit = (p: V3, q: V3, r: V3) => {
      if (!this.bend) { this.emitTriangle(p, q, r, nn, nn, nn); return; }
      const [u, v, w] = [p, q, r].map(this.bend);
      this.emitTriangle(p, q, r, u, v, w);
    };
    if (!pieces) { emit(a, b, c); return; }
    for (const p of pieces) for (let i = 2; i < p.length; i++) {
      ab.subVectors(p[i - 1], p[0]); ac.subVectors(p[i], p[0]);
      if (ab.cross(ac).lengthSq() > 1e-10) emit(p[0], p[i - 1], p[i]);
    }
  }

  /** Already wound and normalised. A streaming builder can consume the three
   * corners here without first allocating a second copy of the whole model. */
  protected emitTriangle(a: V3, b: V3, c: V3, na: V3, nb: V3, nc: V3) {
    const list = this.out();
    const before = list.length / 6;
    list.push(a.x, a.y, a.z, na.x, na.y, na.z);
    list.push(b.x, b.y, b.z, nb.x, nb.y, nb.z);
    list.push(c.x, c.y, c.z, nc.x, nc.y, nc.z);
    const lift = this.lift;
    let lifts = this.lifts.get(this.material);
    if (lift === null && !lifts) return;
    if (!lifts) this.lifts.set(this.material, lifts = new Array<number>(before).fill(0));
    for (const p of [a, b, c]) lifts.push(lift === null ? 0 : typeof lift === 'number' ? lift : lift(p.x, p.z));
  }

  /** A continuous casting or carving. Angle weighting keeps normals independent of
   * the long thin triangles of a reduced mesh. Duplicate a vertex at a hard edge. */
  smoothSurface(points: V3[], indices: Uint16Array) {
    const normals = points.map(() => v3(0,0,0));
    const a = v3(0,0,0), b = v3(0,0,0), n = v3(0,0,0);
    for (let i=0; i<indices.length; i+=3) {
      for (let j=0; j<3; j++) {
        const k = indices[i+j];
        a.subVectors(points[indices[i+(j+1)%3]], points[k]);
        b.subVectors(points[indices[i+(j+2)%3]], points[k]);
        n.crossVectors(a,b);
        const area = n.length();
        if (area) normals[k].addScaledVector(n, Math.atan2(area,a.dot(b))/area);
      }
    }
    for (const v of normals) v.normalize();
    // A sharp return can cancel the average or point it through the face.
    const dir = (k: number) => normals[k].dot(n) > .05 ? normals[k] : n;
    for (let i=0; i<indices.length; i+=3) {
      const start = points[indices[i]];
      a.subVectors(points[indices[i+1]],start);
      b.subVectors(points[indices[i+2]],start);
      n.crossVectors(a,b);
      if (n.lengthSq() < 1e-16) continue;
      n.normalize();
      const ia = indices[i], ib = indices[i+1], ic = indices[i+2];
      this.emitTriangle(start, points[ib], points[ic], dir(ia), dir(ib), dir(ic));
    }
  }

  /** A quad a b c d (round its edge); `out` as for tri. */
  quad(a: V3, b: V3, c: V3, d: V3, out?: V3) {
    if (out) {
      ab.subVectors(c, a); ac.subVectors(d, b); nn.crossVectors(ab, ac);
      if (nn.dot(out) < 0) { const t = b; b = d; d = t; }
    }
    this.tri(a, b, c); this.tri(a, c, d);
  }

  /**
   * The sides between two rings of equal count (a prism or frustum), facing away from the line
   * through their middles; caps closing either end on request.
   */
  loft(ringA: V3[], ringB: V3[], caps: [boolean, boolean] = [false, false]) {
    const n = ringA.length;
    const ma = mid(ringA), mb = mid(ringB);
    const axis = new THREE.Vector3().subVectors(mb, ma);
    const along = axis.lengthSq() > 1e-12 ? axis.clone().normalize() : new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const c = new THREE.Vector3().addVectors(ringA[i], ringA[j]).add(ringB[i]).add(ringB[j]).multiplyScalar(0.25);
      const m = new THREE.Vector3().addVectors(ma, mb).multiplyScalar(0.5);
      const out = c.sub(m);
      out.addScaledVector(along, -out.dot(along));
      this.quad(ringA[i], ringA[j], ringB[j], ringB[i], out);
    }
    if (caps[0]) this.fan(ringA, along.clone().negate());
    if (caps[1]) this.fan(ringB, along);
  }

  /** A convex ring closed by a fan, facing `out`. */
  fan(ring: V3[], out: V3) {
    for (let i = 1; i < ring.length - 1; i++) this.tri(ring[0], ring[i], ring[i + 1], out);
  }

  /**
   * A straight beam from a to b, `w` across and `d` deep, `d` along `normal` (the face it lies
   * in). Open ends: beams always run into something.
   */
  beam(a: V3, b: V3, w: number, d: number, normal: V3, caps: [boolean, boolean] = [false, false]) {
    const dir = new THREE.Vector3().subVectors(b, a).normalize();
    const n = normal.clone().addScaledVector(dir, -normal.dot(dir));
    if (n.lengthSq() < 1e-8) n.set(dir.y === 0 ? 0 : 1, dir.y === 0 ? 1 : 0, 0).addScaledVector(dir, -dir.y);
    n.normalize();
    const u = new THREE.Vector3().crossVectors(dir, n).multiplyScalar(w / 2);
    n.multiplyScalar(d / 2);
    const ring = (p: V3) => [
      p.clone().add(u).add(n), p.clone().sub(u).add(n), p.clone().sub(u).sub(n), p.clone().add(u).sub(n),
    ];
    this.loft(ring(a), ring(b), caps);
  }

  /** A chord along a polyline with level square sections (`size(i)` across at point i): a near-upright girder. */
  chord(points: V3[], size: (i: number) => number, caps: [boolean, boolean] = [true, true]) {
    const rings = points.map((p, i) => {
      const s = size(i) / 2;
      return [v3(p.x - s, p.y, p.z - s), v3(p.x + s, p.y, p.z - s), v3(p.x + s, p.y, p.z + s), v3(p.x - s, p.y, p.z + s)];
    });
    for (let i = 0; i < rings.length - 1; i++) this.loft(rings[i], rings[i + 1], [caps[0] && i === 0, caps[1] && i === rings.length - 2]);
  }

  /** An upright box: middle x, z, from y0 to y1, half sizes hx, hz. */
  box(x: number, z: number, y0: number, y1: number, hx: number, hz: number, caps: [boolean, boolean] = [true, true]) {
    this.loft(
      [v3(x - hx, y0, z - hz), v3(x + hx, y0, z - hz), v3(x + hx, y0, z + hz), v3(x - hx, y0, z + hz)],
      [v3(x - hx, y1, z - hz), v3(x + hx, y1, z - hz), v3(x + hx, y1, z + hz), v3(x - hx, y1, z + hz)],
      caps,
    );
  }

  /** A level square frame from y0 to y1: outer half `o`, a hole of half `i` (0: none). */
  squareRing(y0: number, y1: number, o: number, i: number) {
    if (i <= 0) { this.box(0, 0, y0, y1, o, o); return; }
    const sq = (h: number, y: number) => [v3(-h, y, -h), v3(h, y, -h), v3(h, y, h), v3(-h, y, h)];
    const o0 = sq(o, y0), o1 = sq(o, y1), i0 = sq(i, y0), i1 = sq(i, y1);
    const up = v3(0, 1, 0), down = v3(0, -1, 0);
    for (let k = 0; k < 4; k++) {
      const l = (k + 1) % 4;
      const side = new THREE.Vector3().addVectors(o0[k], o0[l]).setY(0);
      this.quad(o0[k], o0[l], o1[l], o1[k], side);
      this.quad(i0[k], i0[l], i1[l], i1[k], side.clone().negate());
      this.quad(o1[k], o1[l], i1[l], i1[k], up);
      this.quad(o0[k], o0[l], i0[l], i0[k], down);
    }
  }

  /** A shape turned about the vertical: profile [radius, y] bottom to top, `segments` round, `turn` its start angle. */
  lathe(profile: [number, number][], segments: number, turn = 0) {
    const rings = profile.map(([r, y]) => {
      const ring: V3[] = [];
      for (let k = 0; k < segments; k++) {
        const a = turn + k / segments * Math.PI * 2;
        ring.push(v3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      return ring;
    });
    for (let i = 0; i < rings.length - 1; i++) {
      const tip = profile[i + 1][0] < 1e-3;
      if (tip) {
        const apex = v3(0, profile[i + 1][1], 0);
        for (let k = 0; k < segments; k++) {
          const a = rings[i][k], b = rings[i][(k + 1) % segments];
          this.tri(a, b, apex, new THREE.Vector3().addVectors(a, b).setY(0));
        }
      } else this.loft(rings[i], rings[i + 1]);
    }
    if (profile[0][0] > 1e-3) this.fan(rings[0], v3(0, -1, 0));
    const last = profile[profile.length - 1];
    if (last[0] > 1e-3) this.fan(rings[rings.length - 1], v3(0, 1, 0));
  }

  /** The gathered faces: one non-indexed geometry (position, normal; iGround once lifted) per material. */
  finish(): Map<string, THREE.BufferGeometry> {
    const out = new Map<string, THREE.BufferGeometry>();
    for (const [key, list] of this.parts) {
      const data = new Float32Array(list);
      const geometry = new THREE.BufferGeometry();
      const buffer = new THREE.InterleavedBuffer(data, 6);
      geometry.setAttribute('position', new THREE.InterleavedBufferAttribute(buffer, 3, 0));
      geometry.setAttribute('normal', new THREE.InterleavedBufferAttribute(buffer, 3, 3));
      const lifts = this.lifts.get(key);
      if (lifts) geometry.setAttribute('iGround', new THREE.BufferAttribute(new Float32Array(lifts), 1));
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      // the relief moves lifted vertices up and down: room for that, or a part is culled while in view
      if (lifts) geometry.boundingSphere!.radius += lifts.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
      out.set(key, geometry);
    }
    return out;
  }
}

function mid(ring: V3[]) {
  const m = new THREE.Vector3();
  for (const p of ring) m.add(p);
  return m.multiplyScalar(1 / ring.length);
}
