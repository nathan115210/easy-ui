import type { PlaywrightTestConfig } from '@playwright/test';
import { storybookConfig } from '../../shared/storybook-tests/config';

const config: PlaywrightTestConfig = storybookConfig(6017);

export default config;
