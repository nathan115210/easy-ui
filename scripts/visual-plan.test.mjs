import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planVisualComparison } from './visual-plan.mjs';

const story = (id, tags = [], type = 'story') => ({ id, tags, type });
const index = (...entries) => ({
  entries: Object.fromEntries(entries.map((entry) => [entry.id, entry])),
});

test('compares exact story IDs and reports additions/removals per project', () => {
  const base = index(
    story('button--primary'),
    story('button--old'),
    story('button--mobile', ['mobileOnly']),
    story('button--docs', [], 'docs'),
    story('button--skipped', ['skipVisual']),
  );
  const head = index(
    story('button--primary'),
    story('button--primary-large'),
    story('button--mobile'),
    story('button--docs', [], 'docs'),
    story('button--skipped', ['skipVisual']),
  );
  const plan = planVisualComparison(base, head);
  assert.deepEqual(plan.compare, {
    'desktop-chrome': ['button--primary'],
    'mobile-chrome': ['button--mobile', 'button--primary'],
  });
  assert.deepEqual(plan.added, {
    'desktop-chrome': ['button--mobile', 'button--primary-large'],
    'mobile-chrome': ['button--primary-large'],
  });
  assert.deepEqual(plan.removed, {
    'desktop-chrome': ['button--old'],
    'mobile-chrome': ['button--old'],
  });
  assert.equal(plan.hasAdded, true);
});

test('marks all eligible stories as initial baseline when platform does not exist on base', () => {
  const plan = planVisualComparison(
    null,
    index(story('native--primary'), story('native--mobile', ['mobileOnly'])),
  );
  assert.deepEqual(plan.compare, { 'desktop-chrome': [], 'mobile-chrome': [] });
  assert.deepEqual(plan.added, {
    'desktop-chrome': ['native--primary'],
    'mobile-chrome': ['native--mobile', 'native--primary'],
  });
  assert.equal(plan.hasAdded, true);
});

test('preserves normal comparison and detects newly skipped visual coverage', () => {
  const plan = planVisualComparison(
    index(story('primary'), story('disabled')),
    index(story('primary'), story('disabled', ['skipVisual'])),
  );
  assert.deepEqual(plan.compare, { 'desktop-chrome': ['primary'], 'mobile-chrome': ['primary'] });
  assert.deepEqual(plan.removed, { 'desktop-chrome': ['disabled'], 'mobile-chrome': ['disabled'] });
  assert.equal(plan.hasAdded, false);
});

test('fails closed on an existing baseline with no common eligible stories', () => {
  assert.throws(
    () => planVisualComparison(index(story('old')), index(story('new'))),
    /No comparable visual stories/,
  );
  assert.throws(
    () => planVisualComparison(null, index(story('skip', ['skipVisual']))),
    /No eligible visual stories/,
  );
});
