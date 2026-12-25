import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface StoryEntry {
  id: string;
  title: string;
  name: string;
  tags: string[];
}

interface StorybookIndex {
  entries: Record<string, StoryEntry & { type: 'story' | 'docs' }>;
}

const indexPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'index.json');

/** Every story in the built Storybook, optionally narrowed by STORY_FILTER (substring of id or title). */
export function loadStories(): StoryEntry[] {
  let index: StorybookIndex;
  try {
    index = JSON.parse(readFileSync(indexPath, 'utf8')) as StorybookIndex;
  } catch {
    throw new Error(`${indexPath} not found. Run "npm run build:storybook" first.`);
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
