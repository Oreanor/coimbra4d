// West porch, relative to the cathedral datum. Keep the 1934 survey
// and the seven older treads common to the rendered and walked stair.
export const STEPS_1934: readonly (readonly [number, number])[] = [[0.13, 0], [0.5, -0.22], [0.87, -0.45], [1.24, -0.67], [1.61, -0.88], [1.98, -1.1], [2.35, -1.32], [2.72, -1.55], [3.65, -1.75], [4.02, -1.95], [4.39, -2.17], [4.76, -2.38], [5.13, -2.6], [5.5, -2.83], [5.87, -3.05]];
export const terraceSteps = Array.from({length:7},(_,i)=>({
  half:2.65+.35*i, out:.35+.35*i, y:-1.1*i/7,
}));
