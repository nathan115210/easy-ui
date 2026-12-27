import { test as base, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface StoryEntry {
  id: string;
  title: string;
  name: string;
  tags: string[];
}

interface StorybookIndex {
  entries: Record<string, StoryEntry & { type: 'story' | 'docs' }>;
}

const indexPath = join(process.cwd(), 'storybook-static', 'index.json');

/** Every story in the built Storybook, optionally narrowed by STORY_FILTER (substring of id or title). */
export function loadStories(): StoryEntry[] {
  let index: StorybookIndex;
  try {
    index = JSON.parse(readFileSync(indexPath, 'utf8')) as StorybookIndex;
  } catch {
    throw new Error(`${indexPath} not found. Run "pnpm build:storybook" first.`);
  }
  const filter = process.env.STORY_FILTER?.toLowerCase();
  return Object.values(index.entries)
    .filter((entry) => entry.type === 'story')
    .filter(
      (entry) => !filter || entry.id.includes(filter) || entry.title.toLowerCase().includes(filter),
    );
}

export const themes = ['light', 'dark'] as const;
export type Theme = (typeof themes)[number];

/** a11y.manual stops addon-a11y from running its own axe pass, which would race the test's scan. */
export const storyUrl = (id: string, theme: Theme) =>
  `/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=theme:${theme};a11y.manual:!true`;

/**
 * Waits until Storybook has rendered the story and run its play() function, then returns the settled phase
 * ('finished' normally; 'errored'/'aborted' when rendering failed). A failing play() assertion does not change
 * the phase — it is reported as a console error, which interactions.spec.ts collects.
 */
export async function waitForStory(page: Page): Promise<string> {
  const handle = await page.waitForFunction(
    () => {
      const preview = (
        window as unknown as { __STORYBOOK_PREVIEW__?: { storyRenders?: { phase?: string }[] } }
      ).__STORYBOOK_PREVIEW__;
      const phase = preview?.storyRenders?.at(-1)?.phase;
      return phase && ['finished', 'completed', 'errored', 'aborted'].includes(phase)
        ? phase
        : false;
    },
    undefined,
    { timeout: 20_000 },
  );
  return (await handle.jsonValue()) as string;
}

interface Channel {
  on(event: string, listener: (payload: { storyId: string }) => void): void;
  off(event: string, listener: (payload: { storyId: string }) => void): void;
  emit(event: string, payload: object): void;
}

let sharedPage: Page | undefined;
let shown: string | undefined;

/** `storyPage` is one page per worker, so a run loads the Storybook bundle once instead of once per test. */
export const test = base.extend<{ storyPage: Page }>({
  storyPage: async ({ browser }, provide) => {
    sharedPage ??= await (await browser.newContext()).newPage();
    await provide(sharedPage);
  },
});

/** Shows a story in `storyPage`: a page load the first time, then a remount inside the loaded Storybook. */
export async function showStory(page: Page, id: string, theme: Theme): Promise<void> {
  const previous = shown;
  shown = undefined; // a story that fails to render makes the next one start from a fresh page load
  if (previous) {
    await page.evaluate(
      async ({ previous, id, theme }) => {
        const channel = (window as unknown as { __STORYBOOK_ADDONS_CHANNEL__: Channel })
          .__STORYBOOK_ADDONS_CHANNEL__;
        const emitAndWait = (storyId: string, event: string, payload: object) =>
          new Promise<void>((resolve) => {
            const onFinished = (finished: { storyId: string }) => {
              if (finished.storyId !== storyId) return;
              channel.off('storyFinished', onFinished);
              resolve();
            };
            channel.on('storyFinished', onFinished);
            channel.emit(event, payload);
          });
        await emitAndWait(previous, 'updateGlobals', { globals: { theme } });
        if (previous === id) await emitAndWait(id, 'forceRemount', { storyId: id });
        else await emitAndWait(id, 'setCurrentStory', { storyId: id, viewMode: 'story' });
      },
      { previous, id, theme },
    );
  } else {
    await page.goto(storyUrl(id, theme));
  }
  await page.waitForSelector('#storybook-root > *', { state: 'attached' });
  const phase = await waitForStory(page);
  if (phase === 'errored' || phase === 'aborted')
    throw new Error(`Story "${id}" ended in "${phase}"`);
  await page.evaluate(() => document.fonts.ready);
  shown = id;
}
