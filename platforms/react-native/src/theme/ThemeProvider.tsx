import { darkTheme, lightTheme, type EasyTheme } from '@easy-ui/tokens/native';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';

export type ThemeMode = 'system' | 'light' | 'dark';

const ThemeContext = createContext<EasyTheme>(lightTheme);

export interface ThemeProviderProps {
  /** 'system' follows the OS appearance via useColorScheme(). @default 'system' */
  mode?: ThemeMode;
  children: ReactNode;
}

export function ThemeProvider({ mode = 'system', children }: ThemeProviderProps) {
  const scheme = useColorScheme();
  const resolved = mode === 'system' ? (scheme === 'dark' ? 'dark' : 'light') : mode;
  return (
    <ThemeContext.Provider value={resolved === 'dark' ? darkTheme : lightTheme}>
      {children}
    </ThemeContext.Provider>
  );
}

/** The active Easy theme (Light outside a provider). */
export function useTheme(): EasyTheme {
  return useContext(ThemeContext);
}

/** Tracks the OS Reduce Motion setting so components can skip non-essential animation. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => active && setReduced(value));
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduced;
}
