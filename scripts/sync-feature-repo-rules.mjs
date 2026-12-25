#!/usr/bin/env node
/**
 * Layer 3 of the Code Factory rules: writes the pointer to docs/ai-rules/easy-ui-consumer.md into a Feature repo.
 *
 *   node scripts/sync-feature-repo-rules.mjs <repo-path>... [--dry-run] [--tool-files]
 *
 * AGENTS.md gets a managed block (added or updated in place; the rest of the file is untouched).
 * --tool-files also creates missing CLAUDE.md, GEMINI.md and .github/copilot-instructions.md that refer to AGENTS.md.
 * An existing tool file is never edited; one that does not mention AGENTS.md is reported and the exit code is 1.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const CORE_REPOS = ['easy-ui', 'easy-api', 'easy-tools'];

const BEGIN =
  '<!-- code-factory:begin (managed by easy-ui/scripts/sync-feature-repo-rules.mjs) -->';
const END = '<!-- code-factory:end -->';
const BLOCK = `${BEGIN}

## Code Factory

This repo is a **Feature Team** project. Dependencies go one way: \`Feature → Core\`.
Before any UI/UX work, read \`~/dev/easy-ui/docs/ai-rules/easy-ui-consumer.md\`
([on GitHub](https://github.com/nathan115210/easy-ui/blob/master/docs/ai-rules/easy-ui-consumer.md)).
Repo-specific additions go outside this block.

${END}`;

const READ_AGENTS = 'Read `AGENTS.md` in the project root. Add nothing here.\n';
const TOOL_FILES = {
  'CLAUDE.md': '@AGENTS.md\n',
  'GEMINI.md': READ_AGENTS,
  '.github/copilot-instructions.md': READ_AGENTS,
};

const { values: flags, positionals: repos } = parseArgs({
  allowPositionals: true,
  options: { 'dry-run': { type: 'boolean' }, 'tool-files': { type: 'boolean' } },
});

if (repos.length === 0) {
  console.error('Usage: sync-feature-repo-rules.mjs <repo-path>... [--dry-run] [--tool-files]');
  process.exit(1);
}

function fail(message) {
  console.error(`✖ ${message}`);
  process.exitCode = 1;
}

function write(file, content, action) {
  if (!flags['dry-run']) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  console.log(`${flags['dry-run'] ? '(dry run) ' : ''}${action} ${file}`);
}

function syncAgents(repo) {
  const file = join(repo, 'AGENTS.md');
  if (!existsSync(file)) {
    write(file, `# AGENTS.md — ${basename(repo)}\n\n${BLOCK}\n`, 'create');
    return;
  }
  const current = readFileSync(file, 'utf8');
  const start = current.indexOf('<!-- code-factory:begin');
  const end = current.indexOf(END);
  if ((start === -1) !== (end === -1) || end < start) {
    fail(`${file}: damaged code-factory markers, fix them by hand`);
    return;
  }
  const next =
    start === -1
      ? `${current.trimEnd()}\n\n${BLOCK}\n`
      : current.slice(0, start) + BLOCK + current.slice(end + END.length);
  if (next === current) console.log(`up to date ${file}`);
  else write(file, next, 'update');
}

function syncToolFiles(repo) {
  for (const [name, content] of Object.entries(TOOL_FILES)) {
    const file = join(repo, name);
    if (!existsSync(file)) write(file, content, 'create');
    else if (readFileSync(file, 'utf8').includes('AGENTS.md')) console.log(`up to date ${file}`);
    else fail(`${file}: has its own content and no reference to AGENTS.md, merge it by hand`);
  }
}

for (const path of repos) {
  const repo = resolve(path);
  const name = basename(repo);
  if (!name.startsWith('easy-') || CORE_REPOS.includes(name)) {
    fail(`${repo}: not a Feature repo (expected easy-*, not ${CORE_REPOS.join(', ')})`);
  } else if (!existsSync(join(repo, '.git'))) {
    fail(`${repo}: not a Git repository`);
  } else {
    syncAgents(repo);
    if (flags['tool-files']) syncToolFiles(repo);
  }
}
