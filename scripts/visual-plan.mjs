import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projects = ['desktop-chrome', 'mobile-chrome'];

function eligibleStories(index, project) {
  return Object.values(index.entries)
    .filter((entry) => entry.type === 'story')
    .filter((entry) => !entry.tags.includes('skipVisual'))
    .filter((entry) => project === 'mobile-chrome' || !entry.tags.includes('mobileOnly'))
    .map((entry) => entry.id)
    .sort();
}

// Match exact story IDs per browser project. A change to mobileOnly/skipVisual
// is also a coverage change, not a missing or newly created comparison snapshot.
export function planVisualComparison(base, head) {
  const compare = {};
  const added = {};
  const removed = {};
  for (const project of projects) {
    const baseIds = new Set(base ? eligibleStories(base, project) : []);
    const headIds = new Set(eligibleStories(head, project));
    compare[project] = [...headIds].filter((id) => baseIds.has(id));
    added[project] = [...headIds].filter((id) => !baseIds.has(id));
    removed[project] = [...baseIds].filter((id) => !headIds.has(id));
  }
  const count = (plan) => Object.values(plan).reduce((sum, ids) => sum + ids.length, 0);
  if (base && count(compare) === 0) {
    throw new Error('No comparable visual stories in base and PR; refusing an empty comparison.');
  }
  if (count(compare) + count(added) === 0) {
    throw new Error('No eligible visual stories in PR Storybook.');
  }
  return { compare, added, removed, hasAdded: count(added) > 0 };
}

function reportPlan(plan, hasBase) {
  return [
    '## Visual comparison coverage',
    ...(hasBase ? [] : ['First platform baseline: no base Storybook; no visual comparison.']),
    ...projects.flatMap((project) => [
      `### ${project}`,
      `- Comparable stories: ${plan.compare[project].length} (light and dark)`,
      `- New visual coverage: ${plan.added[project].length} (rendered, not compared)`,
      ...plan.added[project].map((id) => `  - \`${id}\``),
      `- Removed visual coverage: ${plan.removed[project].length} (not compared)`,
      ...plan.removed[project].map((id) => `  - \`${id}\``),
    ]),
    '',
  ].join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [basePath, headPath, outputDir] = process.argv.slice(2);
  if (basePath === undefined || !headPath || !outputDir) {
    throw new Error(
      'Usage: node scripts/visual-plan.mjs <base index or empty string> <PR index> <output dir>',
    );
  }
  const readIndex = (path) => JSON.parse(readFileSync(path, 'utf8'));
  const plan = planVisualComparison(basePath ? readIndex(basePath) : null, readIndex(headPath));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, 'compare.json'), JSON.stringify(plan.compare));
  writeFileSync(join(outputDir, 'added.json'), JSON.stringify(plan.added));
  const summary = reportPlan(plan, Boolean(basePath));
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `has_added=${plan.hasAdded}\n`);
}
