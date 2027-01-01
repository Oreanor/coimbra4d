// Carved figures stand unchanged through several snapshots, and are the heaviest thing in their squares. Each of
// these is a file of its own, named by what it says: the snapshots that have the very same one share the file.
// A figure that differs by a single bit gets another name, so nothing is ever put in place of something like it.
// The list is of kinds that gave 96 % of what all monuments repeat (January 2027). A kind that is not here is
// kept inside its square as before. A small one is not worth a request.
export const SHARED = new Set(['cruzFigures', 'viaLatinaMarble', 'portalStatue', 'novaFigures', 'especiosaFigures', 'sofiaFigures', 'novoFigures', 'portalCarving']);
export const LEAST = 128 * 1024;
