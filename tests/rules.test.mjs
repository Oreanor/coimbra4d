import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

test('Rule revisions detect edits, additions and removals without publishing another author’s changes', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'coimbra-rules-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const write = (file, content) => {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), content);
  };
  const run = (...args) =>
    spawnSync(process.execPath, [resolve('scripts/rules.mjs'), ...args], { cwd, encoding: 'utf8' });
  const docs = Object.keys(JSON.parse(readFileSync('methodology/versions.json', 'utf8')).files).filter(
    (file) => !file.startsWith('methodology/'),
  );
  const file = 'methodology/topic/step.md';
  for (const doc of docs) write(doc, 'initial\n');
  write(file, 'a');
  assert.equal(run('--bump', ...docs, file).status, 0);
  write('AGENTS.md', 'initial\r\n');
  assert.equal(run().status, 0);
  write(file, 'b');
  write('methodology/other.md', 'draft');
  assert.equal(run().status, 1);
  assert.match(run('--bump', file).stderr, /other\.md/);
  assert.equal(run('--bump', 'methodology/other.md').status, 0);
  assert.match(run('--since', '1').stdout, /v2 methodology\/topic\/step\.md/);
  assert.doesNotMatch(run('--since', '2').stdout, /step\.md/);
  assert.equal(run('--bump', file).status, 1);
  unlinkSync(join(cwd, file));
  assert.equal(run('--bump', file).status, 0);
  assert.match(run('--since', '3').stdout, /удалён/);
  assert.equal(run('--since', '5').status, 1);
});
