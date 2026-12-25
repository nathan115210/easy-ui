import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Easy Design System',
    fontBase: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    colorPrimary: '#005E9E',
    colorSecondary: '#005E9E',
    appBg: '#F6F8FA',
    appContentBg: '#FFFFFF',
    barBg: '#FFFFFF',
    textColor: '#0C1218',
  }),
});
