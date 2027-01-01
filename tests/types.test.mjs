import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), run = (...files) => spawnSync(process.execPath, ['scripts/types.mjs', ...files], { cwd: root, encoding: 'utf8', env: { ...process.env, COIMBRA_TURN: '1' } });

test('the quick type check finds a mistake in a named file and says where it is', () => {
  const dir = mkdtempSync(join(tmpdir(), 'types-'));
  try {
    writeFileSync(join(dir, 'good.ts'), 'export type P = readonly [number, number];\nexport const at: P = [1, 2];\n');
    writeFileSync(join(dir, 'bad.ts'), "import type { P } from './good.ts';\nexport const at: P = [1, 2, 3];\n");
    const { status, stdout } = run(join(dir, 'good.ts'), join(dir, 'bad.ts'));
    assert.equal(status, 1, stdout); assert.match(stdout, /bad\.ts\(2,14\)/); assert.match(stdout, /Ошибок: 1/); assert.doesNotMatch(stdout, /good\.ts/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('the quick type check does not pass a file that is not there', () => {
  assert.equal(run('lib/town/no-such-house.ts').status, 2); assert.equal(run().status, 2);
});
test('whoever waits for the type check gets the answer for his own files from the run of another', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'types-')), turns = join(dir, 'turns');
  try {
    writeFileSync(join(dir, 'good.ts'), 'export const at: number = 1;\n'); writeFileSync(join(dir, 'bad.ts'), "export const at: number = 'one';\n");
    const { COIMBRA_TURN, COIMBRA_HEAVY, ...env } = process.env;
    const ask = (file) => new Promise((done) => { const p = spawn(process.execPath, ['scripts/types.mjs', join(dir, file)], { cwd: root, env: { ...env, COIMBRA_TURNS: turns, COIMBRA_TURN_FREE: '0' } }); let out = ''; p.stdout.on('data', (d) => { out += d; }); p.on('close', (code) => done({ code, out, at: Date.now() })); });
    const [a, b, c] = await Promise.all([ask('good.ts'), ask('bad.ts'), ask('good.ts')]);
    for (const x of [a, c]) { assert.equal(x.code, 0, x.out); assert.match(x.out, /Ошибок типов нет, файлов: 1/); assert.doesNotMatch(x.out, /bad/); }
    assert.equal(b.code, 1); assert.match(b.out, /bad\.ts\(1,14\)/);
    assert.deepEqual(readdirSync(turns), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
