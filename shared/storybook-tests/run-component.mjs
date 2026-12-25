#!/usr/bin/env node
/** Usage: pnpm test:visual:component button [--update-snapshots] */
import { spawnSync } from 'node:child_process';

const [filter, ...rest] = process.argv.slice(2);
if (!filter) {
  console.error(
    'Usage: pnpm test:visual:component <story id or title substring> [playwright args]',
  );
  process.exit(1);
}
const result = spawnSync('npx', ['playwright', 'test', 'visual', ...rest], {
  stdio: 'inherit',
  env: { ...process.env, STORY_FILTER: filter },
});
process.exit(result.status ?? 1);
