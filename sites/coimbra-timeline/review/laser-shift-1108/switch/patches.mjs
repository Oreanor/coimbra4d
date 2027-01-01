// The changes of the switch in the code of the town, told once for the trial (hook.mjs) and for the real run (apply.mjs). Each text stands exactly once in its file.
// `told` gives the height a plane had before it was moved: these four drawings know a roof by that number.
export const PATCHES = {
  'lib/town/houses.ts': [["import { castro479, castro479House } from './castro479.ts';", "import { laserShift, told } from './laserShift.ts';\nimport { castro479, castro479House } from './castro479.ts';"],
    ['  h=madalenaTurret(h,year);\n  return h;\n}', '  h=madalenaTurret(h,year);\n  return laserShift(h); // (after all else: it knows a roof by its numbers)\n}'],
    ['h.seed===2019154875 && h.lidar?.compound?.slopes[0][2]===96.8515', 'h.seed===2019154875 && h.lidar?.compound && told(h.lidar.compound.slopes[0])===96.8515']],
  'lib/town/norte.ts': [['h.lidar.compound.slopes[0][2]===96.8515', 'told(h.lidar.compound.slopes[0])===96.8515']],
  'lib/town/carqueja.ts': [['cap?.plane[2]===75.56', 'cap && told(cap.plane)===75.56']],
  'lib/town/arcoAlmedina.ts': [['cap.plane[2]!==42.69', 'told(cap.plane)!==42.69']],
};
export function patched(path, source) {
  const nl = source.includes('\r\n'); let s = source.replaceAll('\r\n', '\n'); const list = PATCHES[path];
  for (const [a, b] of list) { if (s.split(a).length !== 2) throw new Error(`${path}: не один раз: ${a}`); s = s.replace(a, () => b); }
  if (path !== 'lib/town/houses.ts') s = s.replace(/^import /m, () => "import { told } from './laserShift.ts';\nimport ");
  return nl ? s.replaceAll('\n', '\r\n') : s;
}
