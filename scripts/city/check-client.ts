import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLACES_TEXT, YEAR_TEXT, PLACE_TEXT, SNAPSHOT_TEXT } from '../../cities/coimbra/texts.ts';

const key = process.argv[2] ?? '';
if (!/^[a-z][a-z0-9-]*\/[a-f0-9]{16}$/.test(key)) throw new Error('Expected city/revision from the build output');
const root = join('.city-cache', key, 'next/static/chunks');
const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.js'));
if (!files.length) throw new Error('No client JavaScript found');

// Short names can legitimately occur in another project. Look for long passages instead.
const passages = new Set([
  ...Object.values({ ...PLACE_TEXT, ...PLACES_TEXT }).flatMap(p => Object.values(p.about)),
  ...Object.values({ ...SNAPSHOT_TEXT, ...YEAR_TEXT }).flatMap(y => Object.values(y.note)),
].filter(s => s.length >= 96).map(s => s.slice(0, 96)));
let bytes = 0, mentions = 0, matches = 0, compatibility = 0;
const unwanted = new Set<string>();
for (const file of files) {
  const buffer = readFileSync(join(root, file));
  const code = buffer.toString();
  const names = code.match(/coimbra/gi)?.length ?? 0;
  compatibility += code.match(/window\.__coimbra\b/g)?.length ?? 0;
  const texts = [...passages].filter(p => code.includes(p)).length;
  for (const marker of ['note.Coimbra', 'city.Coimbra', 'know today as Coimbra', 'coimbra-342']) {
    if (code.includes(marker)) unwanted.add(marker);
  }
  if (names || texts) console.log(file, { bytes: buffer.length, names, texts });
  bytes += buffer.length;
  mentions += names;
  matches += texts;
}
console.log({ key, files: files.length, bytes, mentions, compatibility, samples: passages.size, matches });
if (unwanted.size) console.log('Local resources:', [...unwanted]);
if (key.startsWith('demo/') && (matches || unwanted.size || !compatibility || mentions !== compatibility)) process.exitCode = 1;
