import type { EasyTheme } from '@easy-ui/tokens/native';
import { useMemo } from 'react';
import { useTheme } from './ThemeProvider';

/** Memoizes a StyleSheet factory per theme, so styles are created once per mode. */
export function useStyles<T>(factory: (theme: EasyTheme) => T): { theme: EasyTheme; styles: T } {
  const theme = useTheme();
  const styles = useMemo(() => factory(theme), [factory, theme]);
  return { theme, styles };
}
