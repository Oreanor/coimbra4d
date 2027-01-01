// The types of a few files, at once: npm run types -- lib/town/new507.ts tests/new507.test.ts
// The check of the whole project stands in the common queue for an hour, and one mistake in a new file makes it red for everybody. This one reads the named files with what
// they import, but looks for mistakes only in the named ones: some seconds instead of minutes. It does not stand for the common check: who imports your file may break too.
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), named = process.argv.slice(2).filter((a) => !a.startsWith('--')).map((f) => resolve(f));
const wrong = named.filter((f) => !existsSync(f) || !/\.tsx?$/.test(f));
if (!named.length || wrong.length) {
  console.error(wrong.length ? `Нет такого файла .ts: ${wrong.map((f) => relative(root, f)).join(', ')}` : 'Назови файлы: npm run types -- lib/town/имя.ts tests/имя.test.ts');
  process.exit(2);
}

// Its own place beside those of the pictures: a picture may last minutes. One at a time: the program holds 0.6 to 1.8 GB, and alone it is done within a minute.
process.env.COIMBRA_TURNS ??= fileURLToPath(new URL('../node_modules/.cache/coimbra-types', import.meta.url));
process.env.COIMBRA_TURN_PLACES ??= '1';
// Each reads nearly the whole code of the town, whatever files it is asked for. So the one whose turn has come looks at the files of all who wait, and leaves each of them the answer for its own:
// on 1 January 2027 sixteen stood here for half an hour one behind another. What was asked before the reading began was saved before it, so the answer holds.
const folder = process.env.COIMBRA_TURNS, mine = String(process.pid), paper = (kind, pid) => `${folder}/${kind}-${pid}.json`, all = [{ pid: mine, files: named }];
const open = (file) => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; } };
const drop = (file) => { try { unlinkSync(file); } catch { /* not there */ } };
const take = () => { const answer = open(paper('got', mine)); if (answer) { console.log(answer.text); process.exit(answer.code); } };
if (!process.env.COIMBRA_TURN && !process.env.COIMBRA_HEAVY) {
  mkdirSync(folder, { recursive: true }); drop(paper('got', mine));
  writeFileSync(paper('want', mine), JSON.stringify({ files: named, tries: 0 }));
  process.on('exit', () => { drop(paper('want', mine)); drop(paper('got', mine)); });
  const look = setInterval(take, 400);
  await import('./town/turn.mjs'); clearInterval(look); take();
  // One who was in a run that never came to its end (memory) goes alone.
  if (!open(paper('want', mine))?.tries) for (const name of readdirSync(folder)) {
    const pid = /^want-(\d+)\.json$/.exec(name)?.[1], asked = pid && pid !== mine ? open(`${folder}/${name}`) : null; if (!asked || asked.tries) continue;
    try { process.kill(Number(pid), 0); } catch (e) { if (e.code === 'ESRCH') { drop(`${folder}/${name}`); continue; } }
    writeFileSync(`${folder}/${name}`, JSON.stringify({ ...asked, tries: 1 })); all.push({ pid, files: asked.files.filter((f) => existsSync(f)) });
  }
}
const { default: ts } = await import('typescript');

const read = ts.getParsedCommandLineOfConfigFile(`${root}/tsconfig.json`, { noEmit: true, incremental: false }, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => { throw new Error(ts.flattenDiagnosticMessageText(d.messageText, '\n')); } });
const extra = [`${root}/next-env.d.ts`, ...read.fileNames.filter((f) => /\.d\.ts$/.test(f) && !/[\\/]\.next[\\/]/.test(f))].filter((f) => existsSync(f));
const program = ts.createProgram([...new Set([...all.flatMap((a) => a.files), ...extra])], read.options), host = { getCanonicalFileName: (f) => f, getCurrentDirectory: () => root, getNewLine: () => '\n' };
const errors = new Map(), look = (f) => { if (!errors.has(f)) { const file = program.getSourceFile(f); errors.set(f, file ? [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)] : []); } return errors.get(f); };
for (const { pid, files } of all) {
  const found = files.flatMap(look), text = (found.length ? ts.formatDiagnostics(found, host).trim() + '\n' : '') + (found.length ? `Ошибок: ${found.length}` : `Ошибок типов нет, файлов: ${files.length}`);
  if (pid === mine) { console.log(text); process.exitCode = found.length ? 1 : 0; } else writeFileSync(paper('got', pid), JSON.stringify({ text, code: found.length ? 1 : 0 }));
}
