import type { PlaywrightTestConfig } from '@playwright/test';
import { storybookConfig } from '../../shared/storybook-tests/config';

const config: PlaywrightTestConfig = storybookConfig(6007);

export default config;
