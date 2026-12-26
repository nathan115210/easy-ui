import type { EasyTheme } from '@nathan115210/tokens/native';
import { useTheme } from './ThemeProvider';

type Factory<T> = (theme: EasyTheme) => T;

const cache = new WeakMap<Factory<unknown>, WeakMap<EasyTheme, unknown>>();

function stylesFor<T>(factory: Factory<T>, theme: EasyTheme): T {
  let byTheme = cache.get(factory);
  if (!byTheme) cache.set(factory, (byTheme = new WeakMap()));
  if (!byTheme.has(theme)) byTheme.set(theme, factory(theme));
  return byTheme.get(theme) as T;
}

/**
 * Runs a StyleSheet factory once per theme, shared by every instance of the component. Define the factory outside
 * the component: a new function on each render would never hit the cache.
 */
export function useStyles<T>(factory: Factory<T>): { theme: EasyTheme; styles: T } {
  const theme = useTheme();
  return { theme, styles: stylesFor(factory, theme) };
}
