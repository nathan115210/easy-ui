import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { loadStories, storyUrl, themes, waitForStory } from './stories';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** WCAG 2.2 SC 2.5.8 Target Size (Minimum): 24×24 CSS px, unless spacing gives a 24px circle clear of others. */
const MIN_TARGET = 24;
const TARGETS =
  'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [tabindex="0"]';

interface Box {
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  inline: boolean;
}

type AxeResults = Awaited<ReturnType<AxeBuilder['analyze']>>;

function summarize(violations: AxeResults['violations']): string {
  return violations
    .map((v) => {
      const nodes = v.nodes
        .slice(0, 5)
        .map(
          (n) =>
            `      • ${n.target.join(' ')}\n        ${n.failureSummary?.split('\n').join('\n        ')}`,
        )
        .join('\n');
      return `  [${v.impact ?? 'n/a'}] ${v.id}: ${v.help}\n    ${v.helpUrl}\n${nodes}`;
    })
    .join('\n\n');
}

for (const story of loadStories()) {
  for (const theme of themes) {
    test(`${story.id} · ${theme}`, async ({ page }) => {
      test.skip(story.tags.includes('skipA11y'), 'tagged skipA11y');

      await page.goto(storyUrl(story.id, theme));
      await page.waitForSelector('#storybook-root > *', { state: 'attached' });
      await waitForStory(page);
      await page.evaluate(() => document.fonts.ready);

      const results = await new AxeBuilder({ page })
        .include('#storybook-root')
        .withTags(WCAG_TAGS)
        .analyze();

      expect(
        results.violations,
        `${results.violations.length} WCAG violation(s) in "${story.title} / ${story.name}" (${theme}):\n\n${summarize(results.violations)}`,
      ).toEqual([]);
    });
  }
}

for (const story of loadStories()) {
  test(`${story.id} · target size (2.5.8)`, async ({ page }) => {
    test.skip(story.tags.includes('skipA11y'), 'tagged skipA11y');

    await page.goto(storyUrl(story.id, 'light'));
    await page.waitForSelector('#storybook-root > *', { state: 'attached' });
    await waitForStory(page);
    await page.evaluate(() => document.fonts.ready);

    const boxes: Box[] = await page.$$eval(`#storybook-root :is(${TARGETS})`, (elements) =>
      elements
        .filter((el) => !(el as HTMLElement).closest('[inert], [aria-hidden="true"]'))
        .map((el) => {
          const r = el.getBoundingClientRect();
          // Exception "Inline": links inside a sentence are exempt.
          const inline =
            el.tagName === 'A' &&
            getComputedStyle(el).display === 'inline' &&
            !!el.parentElement?.closest('p, li');
          const label = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''} "${(el.textContent ?? '').trim().slice(0, 30)}"`;
          return { label, x: r.x, y: r.y, width: r.width, height: r.height, inline };
        })
        .filter((b) => b.width > 0 && b.height > 0),
    );

    const centre = (b: Box) => ({ cx: b.x + b.width / 2, cy: b.y + b.height / 2 });
    const failures = boxes
      .filter((b) => !b.inline && (b.width < MIN_TARGET || b.height < MIN_TARGET))
      .filter((b) => {
        // Exception "Spacing": a 24px circle on the target's centre must not intersect another target.
        const { cx, cy } = centre(b);
        return boxes.some((o) => {
          if (o === b) return false;
          const nx = Math.max(o.x, Math.min(cx, o.x + o.width));
          const ny = Math.max(o.y, Math.min(cy, o.y + o.height));
          return Math.hypot(cx - nx, cy - ny) < MIN_TARGET / 2;
        });
      })
      .map((b) => `  ${b.label}: ${b.width.toFixed(1)}×${b.height.toFixed(1)}px`);

    expect(
      failures,
      `Targets under ${MIN_TARGET}×${MIN_TARGET}px without spacing:\n${failures.join('\n')}`,
    ).toEqual([]);
  });
}
