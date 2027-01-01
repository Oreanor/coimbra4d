/** A number off a place on the map: the same place and year give the same one. */
export const seedAt = (x, z, year) => (Math.imul(Math.round(x * 4) + 9001, 73856093) ^ Math.imul(Math.round(z * 4) + 7001, 19349663) ^ Math.imul(year, 83492791)) >>> 1;
/** The number a house is known by in every table: off the middle of its outline. */
export const outlineSeed = ([x, z]) => seedAt(x, z, 7);
