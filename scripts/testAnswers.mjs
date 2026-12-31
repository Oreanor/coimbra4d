// A reporter for node --test: the outcome of every file apart, so that one run answers several chats. See heavy.mjs.
import { relative, resolve } from 'node:path';
import { inspect } from 'node:util';

const LONG = 6000;

export default async function* answers(events) {
  const files = {}, unsure = new Set(), errors = new Map();
  let whole = false;
  for await (const { type, data } of events) {
    // The last summary has no file: the run came to its end.
    if (type === 'test:summary' && !data.file) { whole = true; continue; }
    if (type === 'test:interrupted') return;
    if (type === 'test:stderr' && data.file) {
      const key = resolve(data.file);
      errors.set(key, ((errors.get(key) ?? '') + data.message).slice(-LONG));
      continue;
    }
    if (!data?.file || !['test:pass', 'test:fail', 'test:summary'].includes(type)) continue;
    const name = relative(process.cwd(), data.file).replaceAll('\\', '/');
    const own = files[name] ??= { code: 0, passed: 0, failed: 0, text: '' };
    if (type === 'test:summary') {
      if (!data.success) own.code = 1;
      // A test that never came to its end says nothing certain.
      if (data.counts.cancelled) unsure.add(name);
      continue;
    }
    if (data.skip !== undefined || data.todo !== undefined) continue;
    if (type === 'test:pass') { own.passed++; continue; }
    const error = data.details?.error;
    own.code = 1; own.failed++;
    if (own.text.length < LONG) {
      // Of a file that did not even start node says only 'test failed', the reason is in its own words.
      const words = error?.exitCode !== undefined && errors.get(resolve(data.file))?.trim();
      own.text += `  ✖ ${data.name}\n${words || inspect(error?.cause ?? error, { depth: 3 })}\n`.slice(0, LONG);
    }
    // The file itself fell, not a test in it: killed or out of memory, it has no answer.
    if (error?.signal || error?.exitCode > 1) unsure.add(name);
  }
  if (!whole) return;
  for (const name of unsure) delete files[name];
  yield JSON.stringify({ files, unsure: [...unsure] });
}
