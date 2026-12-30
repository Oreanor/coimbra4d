// №3314, Largo Dom Dinis, 2026. DGT LO-175360 (July 2024) and CMC 2021/24.
// u follows the street from the west corner, v points into the plot.
// Convert a*u + b*v + c to the world axes relative to outline[0].
const plane = (a, b, c) => [0.9088*a + 0.4172*b, 0.4172*a - 0.9088*b, c];
export const largoDomDinis = new Map([[723181519, {
  outline: [[258.3,96], [274.2,103.3], [277.4,96.9], [261.9,89.2]],
  slopes: [
    // Lower hipped roof on both sides of the raised centre.
    plane(.415,0,103.237), plane(-.516,0,103.237 + .516*17.52),
    plane(0,.488,103.237), plane(0,-.39,103.237 + .39*7.1),
    // Short upper pitches and the steep transition to the lower roof.
    plane(.555,0,105.648 - .555*6), plane(-.679,0,105.648 + .679*11.7),
    plane(0,.535,105.648 - .535), plane(0,-.514,105.648 + .514*5.8),
    plane(6.32,0,105.648 - 6.32*6.225), plane(-3.7,0,105.648 + 3.7*11.62),
    plane(0,2.4,105.648 - 2.4), plane(0,-4.42,105.648 + 4.42*5.974)
  ],
  groups: [[0,1,2,3], [4,5,6,7,8,9,10,11]]
}]]);
