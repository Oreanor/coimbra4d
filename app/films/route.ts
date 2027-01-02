import { catalogue } from './page.mjs';

// The player with our own copies comes first: this is where films can be watched.
export function GET() {
  return catalogue('films-local.html');
}
