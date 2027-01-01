// Looks for places where a model lets the eye in: a slit between two parts, a roof without an end, a wall with one face.
// From outside, a closed body never shows the back of a face. Where it does, the viewer draws nothing, and one sees through the house.
//
//   npm run seams -- trindade trindade-church          every epoch, both far levels
//   npm run seams -- coliseu --year=1934 --detail=0,1,2 --look
//   npm run seams -- house-1507925176 --year=1934,2026 --detail=0,1,2     a common house, by its seed
//   … --town=folder/town.json.gz                     another build of the town, with a single --year
//   npm run seams -- --all --least=3                 every monument with what stands within reach of it, the worst first, coarsely; --part=1/2 does one half
//
// The land and the common houses of the epoch stand around as blind bodies (public/<epoch>), so that a wall leaning on a slope or a neighbour is not taken for a hole.
// Several ids are set together, so that the joint between them is looked at too. --look draws the views with the open places in red (tmp/seams-ID.jpg).
// It does not see a gap with nothing behind it, nor a wall that comes out through a roof: those are for the eye.
// The turn comes before the town's code is even read: a dozen programs in waiting held 118 MB each, and the two at work had none left (1 January 2027).
import './turn.mjs';

await import('./seamsRun.mjs');
