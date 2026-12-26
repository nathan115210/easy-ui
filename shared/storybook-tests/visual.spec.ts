import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { loadStories, storyUrl, themes } from './stories';

// The CI plan selects exact story IDs per project; local runs still cover all stories.
const plan = process.env.VISUAL_STORY_PLAN
  ? (JSON.parse(readFileSync(process.env.VISUAL_STORY_PLAN, 'utf8')) as Record<string, string[]>)
  : undefined;

async function prepare(page: Page) {
  await page.waitForSelector('#storybook-root > *', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content:
      '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }',
  });
}

for (const story of loadStories()) {
  const skip = story.tags.includes('skipVisual');
  const mobileOnly = story.tags.includes('mobileOnly');

  for (const theme of themes) {
    test(`${story.id} · ${theme}`, async ({ page }, testInfo) => {
      const projectStories = plan?.[testInfo.project.name];
      if (plan && !projectStories)
        throw new Error(`Missing visual plan for ${testInfo.project.name}`);
      test.skip(
        Boolean(projectStories && !projectStories.includes(story.id)),
        'not in visual comparison plan',
      );
      test.skip(skip, 'tagged skipVisual');
      test.skip(mobileOnly && testInfo.project.name !== 'mobile-chrome', 'tagged mobileOnly');

      await page.goto(storyUrl(story.id, theme));
      await prepare(page);
      await expect(page).toHaveScreenshot(`${story.id}--${theme}.png`, { fullPage: true });
    });
  }
}
