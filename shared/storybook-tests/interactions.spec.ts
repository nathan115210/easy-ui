import { stripVTControlCharacters } from 'node:util';
import { expect, test } from '@playwright/test';
import { loadStories, storyUrl, waitForStory } from './stories';

/** Runs every story tagged `interaction`; fails when rendering errors or play() reports a failed assertion. */
const stories = loadStories().filter((story) => story.tags.includes('interaction'));

test('there are interaction stories to run', () => {
  expect(stories.length).toBeGreaterThan(0);
});

for (const story of stories) {
  test(`${story.id} play()`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      // ANSI colour codes are stripped so the report stays readable.
      if (message.type() === 'error') errors.push(stripVTControlCharacters(message.text()));
    });

    await page.goto(storyUrl(story.id, 'light'));
    const phase = await waitForStory(page);

    expect(
      ['finished', 'completed'],
      `"${story.title} / ${story.name}" ended in "${phase}"`,
    ).toContain(phase);
    expect(errors, `"${story.title} / ${story.name}" play() failed:\n${errors.join('\n')}`).toEqual(
      [],
    );
  });
}
