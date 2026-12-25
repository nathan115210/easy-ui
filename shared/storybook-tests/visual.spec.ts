import { expect, test, type Page } from '@playwright/test';
import { loadStories, storyUrl, themes } from './stories';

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
      test.skip(skip, 'tagged skipVisual');
      test.skip(mobileOnly && testInfo.project.name !== 'mobile-chrome', 'tagged mobileOnly');

      await page.goto(storyUrl(story.id, theme));
      await prepare(page);
      await expect(page).toHaveScreenshot(`${story.id}--${theme}.png`, { fullPage: true });
    });
  }
}
