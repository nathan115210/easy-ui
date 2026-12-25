import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { ThemeProvider, type ThemeMode } from './theme';

/** RNTL 14 renders asynchronously (React 19 act); always await. */
export function renderWithTheme(
  ui: ReactElement,
  mode: ThemeMode = 'light',
): ReturnType<typeof render> {
  return render(<ThemeProvider mode={mode}>{ui}</ThemeProvider>);
}
