// Looks at the town without a browser (scripts/town/raster.mjs): a PNG of a snapshot, or of one building alone.
//   node --experimental-strip-types scripts/town/look.mjs --out=a.png --year=1185 --eye=x,z,h --aim=x,z,h [--fov=40] [--size=960x640] [--relief=folder] [--bare]
//     x east and z south of the forum, h over the ground there, all m
//   … --out=a.png --one=<monument's id in data/monuments.json> | --kind=<kind> [--as=w,d,h] [--look={"state":"new"}] [--year=1185] [--detail=0] [--around=1.6] [--slope=0.1]
//     four sides of it on one sheet: from the front left, the front right, behind, and above
// The turn comes before the town's code is even read: a dozen programs in waiting held 118 MB each, and the two at work had none left (1 January 2027).
import './turn.mjs';

await import('./lookRun.mjs');
