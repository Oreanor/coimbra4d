import type { MeshKit, V3 } from '../../../src/world3d/landmarks/meshKit.ts';

// Letter strokes on a four-by-six grid. Each successive pair is an (x,y) point measured from the top left.
export const strokes: Record<string, string> = {
  J: '00404536160504', F: '060040 0333', X: '0046 4006',
  '2': '0110304142030646', '3': '0010304142233344453606',
  '5': '400002324345361605', '6': '4030010516364544331304',
  L: '000646', V: '002640', P: '06003041423303', H: '0006 4046 0343',
  Q: '103041453616050110 2446', '7': '004016', '0': '103041453616050110', '-': '0333',
  C: '4130100105163645', O: '103041453616050110', I: '2026',
  M: '0600234046', B: '06003041423303 3344453606', R: '06003041423303 2346', A: '062046 1434',
  S: '413010010213334445361605', E: '40000646 0333', U: '000516364540', T: '0040 2026',
  N: '06004640', Z: '00400646', G: '41301001051636454323', D: '06003041453606',
  '1': '112026 1636', '9': '0536454130100102133342', '4': '36300444', '8': '133342413010010213 133344453616050413',
};

type LetterFace = (x: number, y: number, radius: number) => V3;

/** A line of capitals centred on a flat face. Only used at the closest distance. */
export function capitals(kit: MeshKit, p: LetterFace, line: string, top: number, r: number, sx: number, sy: number, half: number) {
  const out = p(0, 0, 1).sub(p(0, 0, 0));
  for (let i = 0; i < line.length; i++) {
    if (line[i] === ' ') continue;
    const at = (u: number, v: number) => p(((i - (line.length - 1) / 2) * 6 + u - 2) * sx, top - v*sy, r);
    const stroke = (a: V3, b: V3) => {
      const along = b.clone().sub(a).normalize();
      const right = along.clone().cross(out).multiplyScalar(half);
      a.addScaledVector(along, -half/2);
      b.addScaledVector(along, half/2);
      kit.quad(a.clone().sub(right), a.add(right), b.clone().add(right), b.sub(right), out);
    };
    for (const path of strokes[line[i].normalize('NFD')[0]].split(' ')) {
      const point = (k: number) => at(Number(path[k]), Number(path[k+1]));
      for (let k = 2; k < path.length; k += 2) stroke(point(k-2), point(k));
    }
    if ('ÕÃ'.includes(line[i])) {
      stroke(at(.2,-1), at(1.2,-1.7));
      stroke(at(1.2,-1.7), at(2.8,-1));
      stroke(at(2.8,-1), at(3.8,-1.7));
    }
    if ('ÉÍ'.includes(line[i])) stroke(at(1.6,-1), at(3.2,-2));
    if (line[i] === 'Ê') {
      stroke(at(.6,-1), at(2,-2));
      stroke(at(2,-2), at(3.4,-1));
    }
  }
}
