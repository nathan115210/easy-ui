import { darkTheme, lightTheme, type EasyTheme } from '@nathan115210/tokens/native';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';

export type ThemeMode = 'system' | 'light' | 'dark';

const ThemeContext = createContext<EasyTheme>(lightTheme);
const ReducedMotionContext = createContext(false);

export interface ThemeProviderProps {
  /** 'system' follows the OS appearance via useColorScheme(). @default 'system' */
  mode?: ThemeMode;
  children: ReactNode;
}

export function ThemeProvider({ mode = 'system', children }: ThemeProviderProps) {
  const scheme = useColorScheme();
  const reducedMotion = useReduceMotionSetting();
  const resolved = mode === 'system' ? (scheme === 'dark' ? 'dark' : 'light') : mode;
  return (
    <ThemeContext.Provider value={resolved === 'dark' ? darkTheme : lightTheme}>
      <ReducedMotionContext.Provider value={reducedMotion}>
        {children}
      </ReducedMotionContext.Provider>
    </ThemeContext.Provider>
  );
}

/** The active Easy theme (Light outside a provider). */
export function useTheme(): EasyTheme {
  return useContext(ThemeContext);
}

/**
 * Whether the OS Reduce Motion setting is on, so components can skip non-essential animation. The provider reads the
 * setting once for the whole app; outside a provider this is false.
 */
export function useReducedMotion(): boolean {
  return useContext(ReducedMotionContext);
}

function useReduceMotionSetting(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    // The first read is asynchronous: skip its result once an event has reported a newer value.
    let outdated = false;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      outdated = true;
      setReduced(value);
    });
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (!outdated) setReduced(value);
      })
      .catch(() => {}); // The platform cannot tell: keep animations on.
    return () => {
      outdated = true;
      subscription.remove();
    };
  }, []);
  return reduced;
}
