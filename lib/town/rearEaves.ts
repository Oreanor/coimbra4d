/**
 * Rear walls whose eaves lie lower than those of the street: metres below the head of the walls, by house and by edge of its outline.
 * The numbers come from the roofs the laser of 2024 gave these houses. Found by review/check-rear-eaves.mjs, reasons in review/rear-eaves-426.md.
 * A house with its own facade record has the same thing there, as `eavesDrop`, and that goes first.
 */
export const REAR_EAVES: Record<number, Record<number, number>> = {
  168345074: { 0: 1.8, 4: 1.35 },
  723529224: { 6: 1.75, 7: 1.7 },
  798702931: { 2: 0.4, 3: 1.55, 4: 1.55, 5: 0.5 },
  739875365: { 2: 0.9 },
  813340790: { 4: 1.0 },
  1000660713: { 4: 1.35 },
  1341197614: { 1: 0.35, 2: 0.65, 4: 1.8, 5: 1.85, 6: 1.8 },
  1341510376: { 0: 1.5, 1: 2.1, 2: 2.35 },
  1561126634: { 0: 0.3, 1: 0.3 },
  1650629252: { 2: 0.3 },
  2033625814: { 1: 0.56, 2: 0.56, 3: 0.2 },
  1718200145: { 2: 1.09, 3: 1.5, 4: 1.5, 5: 1.5 },
  1827740426: { 11: 0.4, 12: 0.4 },
  1942806899: { 0: 0.5 },
  2051843127: { 4: 1.5 },
};
