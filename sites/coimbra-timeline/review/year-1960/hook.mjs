// Tries the year 1960 in memory: node --import ./sites/coimbra-timeline/review/year-1960/hook.mjs --experimental-strip-types --test tests/words.test.ts
import { registerHooks } from 'node:module';
import { patched } from './edits.mjs';
registerHooks({ load(url, context, next) { const out = next(url, context); if (!url.startsWith('file:') || !out.source) return out; const was = out.source.toString(), now = /settings\.ts$|yearTexts\.ts$|citySettings\.test\.ts$|seamsRun\.mjs$/.test(url) ? patched(url, was) : was; return now === was ? out : { ...out, source: now }; } });
