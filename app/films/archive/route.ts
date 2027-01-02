import { catalogue } from '../page.mjs';

// Every archive record, including films that survive only as descriptions.
export function GET() {
  return catalogue('films.html');
}
