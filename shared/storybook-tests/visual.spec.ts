import { expect } from '@playwright/test';
import { loadStories, showStory, test, themes } from './stories';

for (const story of loadStories()) {
  const skip = story.tags.includes('skipVisual');
  const mobileOnly = story.tags.includes('mobileOnly');

  for (const theme of themes) {
    test(`${story.id} · ${theme}`, async ({ storyPage: page }, testInfo) => {
      test.skip(skip, 'tagged skipVisual');
      test.skip(mobileOnly && testInfo.project.name !== 'mobile-chrome', 'tagged mobileOnly');

      await showStory(page, story.id, theme);
      await page.addStyleTag({
        content:
          '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }',
      });
      await expect(page).toHaveScreenshot(`${story.id}--${theme}.png`, { fullPage: true });
    });
  }
}
