import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./sync-feature-repo-rules.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

let root;
let repo;
let agents;
const read = (file) => readFileSync(file, 'utf8');

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'sync-rules-'));
  repo = join(root, 'easy-demo');
  agents = join(repo, 'AGENTS.md');
  mkdirSync(join(repo, '.git'), { recursive: true });
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

test('creates AGENTS.md, and a second run changes nothing', () => {
  assert.equal(run(repo).status, 0);
  const first = read(agents);
  assert.match(first, /easy-ui-consumer\.md/);
  assert.match(run(repo).stdout, /up to date/);
  assert.equal(read(agents), first);
});

test('keeps existing content and replaces only an outdated block', () => {
  writeFileSync(agents, '# Mine\n\nRule one.\n');
  run(repo);
  const synced = read(agents);
  assert.ok(synced.startsWith('# Mine\n\nRule one.\n\n<!-- code-factory:begin'));

  writeFileSync(agents, synced.replace('Feature Team', 'Old Text') + '\nRule two.\n');
  run(repo);
  assert.equal(read(agents), synced + '\nRule two.\n');
});

test('refuses damaged markers without touching the file', () => {
  const damaged = '# Mine\n\n<!-- code-factory:begin -->\nRule one.\n';
  writeFileSync(agents, damaged);
  assert.equal(run(repo).status, 1);
  assert.equal(read(agents), damaged);
});

test('--dry-run writes nothing', () => {
  assert.equal(run(repo, '--dry-run', '--tool-files').status, 0);
  assert.ok(!existsSync(agents));
  assert.ok(!existsSync(join(repo, '.github')));
});

test('--tool-files creates missing files and never edits one with its own content', () => {
  writeFileSync(join(repo, 'GEMINI.md'), 'Own rules.\n');
  assert.equal(run(repo, '--tool-files').status, 1);
  assert.equal(read(join(repo, 'CLAUDE.md')), '@AGENTS.md\n');
  assert.ok(existsSync(join(repo, '.github/copilot-instructions.md')));
  assert.equal(read(join(repo, 'GEMINI.md')), 'Own rules.\n');
});

test('refuses Core repos, unrelated repos and folders without Git', () => {
  for (const name of ['easy-ui', 'nathan-site']) {
    mkdirSync(join(root, name, '.git'), { recursive: true });
    assert.equal(run(join(root, name)).status, 1);
    assert.ok(!existsSync(join(root, name, 'AGENTS.md')));
  }
  mkdirSync(join(root, 'easy-plain'));
  assert.equal(run(join(root, 'easy-plain')).status, 1);
});
