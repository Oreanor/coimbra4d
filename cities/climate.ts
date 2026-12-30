type RGB = readonly [number, number, number];
export type Climate = {
  grass?: { from: number; to: number; colour: RGB };
  water?: { colour: RGB; absorption: RGB; speed: number; upstream: readonly [number, number] };
};

const vector = (v: unknown, length: number, min: number, max: number) =>
  Array.isArray(v) && v.length === length && v.every(n => Number.isFinite(n) && n >= min && n <= max);

export function checkClimate(value: Climate) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid climate');
  const { grass, water } = value;
  if (grass !== undefined && (!grass || !vector([grass.from, grass.to], 2, -10000, 10000) ||
      grass.to - grass.from < .001 || !vector(grass.colour, 3, 0, 1))) throw new Error('Invalid climate.grass');
  if (water !== undefined && (!water || !vector(water.colour, 3, 0, 1) ||
      !vector(water.absorption, 3, 0, 100) || !vector([water.speed], 1, 0, 100) ||
      !vector(water.upstream, 2, -1, 1))) throw new Error('Invalid climate.water');
}

export const defaultWater = {
  colour: [.04, .08, .10], absorption: [.5, .4, .35], speed: 0, upstream: [0, 0],
} as const;

export const rgb = (colour: RGB) => 'vec3(' + colour.map(v => v.toFixed(6)).join(', ') + ')';
