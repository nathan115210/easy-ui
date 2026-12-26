import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-700.css';
import '@nathan115210/web/styles.css';
import './preview.css';
import type { Decorator, Preview } from '@storybook/react-vite';

/** Custom viewports matching the Easy breakpoints. */
const widths = [320, 414, 536, 768, 1024, 1200, 1440, 1920];
const viewports = Object.fromEntries(
  widths.map((width) => [
    `easy${width}`,
    {
      name: `${width}px`,
      styles: { width: `${width}px`, height: width < 768 ? '800px' : '900px' },
      type: width < 768 ? 'mobile' : width < 1200 ? 'tablet' : 'desktop',
    },
  ]),
);

/** Applies the Light / Dark toolbar choice via data-theme (the same mechanism products use). */
const withTheme: Decorator = (Story, context) => {
  const theme = context.globals.theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  return Story();
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Color mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', icon: 'sun', title: 'Light' },
          { value: 'dark', icon: 'moon', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'padded',
    controls: { expanded: true, matchers: { color: /(background|color)$/i } },
    viewport: { options: viewports },
    a11y: {
      test: 'error',
      options: {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      },
    },
    options: {
      storySort: {
        order: [
          'Introduction',
          'Documentation',
          ['Getting started', 'AI and LLMs', 'Contributing'],
          'Foundations',
          ['Colors', 'Typography', 'Spacing & Grid', 'Elevation'],
          'Components',
          'Templates',
        ],
      },
    },
  },
};

export default preview;
