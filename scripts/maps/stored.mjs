import { geometryBytes } from '../../lib/maps/format.ts';

/** A square as its block keeps it: the figures from files of their own are only named (lib/maps/join.ts). */
export const stored = ({ built, pieces }, keep) =>
  pieces.length ? { ...built, with: pieces.map(it => [keep(it), geometryBytes(it)]) } : built;
/** The names of those files for a whole block. */
export const piecesOf = group => [...new Set(Object.values(group).flatMap(it => it.with?.map(([name]) => name) ?? []))].sort();
/** What a block comes to in memory, its figures included. */
export const bytesOf = group => Object.values(group)
  .reduce((sum, it) => (it.with ?? []).reduce((all, [, bytes]) => all + bytes, sum + geometryBytes(it)), 0);
