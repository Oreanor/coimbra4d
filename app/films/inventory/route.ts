import { catalogue } from '../page.mjs';

// What came of every record: a local copy, a card only, or a closed archive.
export function GET() {
  return catalogue('facts/films-1385.tsv');
}
