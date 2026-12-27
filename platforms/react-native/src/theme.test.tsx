import { darkTheme, lightTheme } from '@nathan115210/tokens/native';
import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { ThemeProvider, useReducedMotion, useTheme } from './theme';
import { useStyles } from './theme/useStyles';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(() => 'dark'),
}));

function Probe() {
  const theme = useTheme();
  return <Text testID="probe">{theme.mode}</Text>;
}

describe('ThemeProvider', () => {
  it('defaults to light outside a provider', async () => {
    await render(<Probe />);
    expect(screen.getByTestId('probe')).toHaveTextContent('light');
  });

  it('follows the system color scheme', async () => {
    expect(useColorScheme).toBeDefined();
    await render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('probe')).toHaveTextContent('dark');
  });

  it('respects an explicit mode', async () => {
    await render(
      <ThemeProvider mode="light">
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('probe')).toHaveTextContent('light');
  });

  it('exposes complete, matching light and dark themes', () => {
    expect(Object.keys(darkTheme.color.background)).toEqual(
      Object.keys(lightTheme.color.background),
    );
    expect(lightTheme.size.touchTarget).toBe(44);
  });
});

describe('useReducedMotion', () => {
  const emit = { change: (_value: boolean) => {} };
  const remove = jest.fn();
  const initial = { resolve: (_value: boolean) => {}, reject: (_reason: Error) => {} };

  function MotionProbe() {
    return <Text testID="motion">{String(useReducedMotion())}</Text>;
  }
  const renderProbes = () =>
    render(
      <ThemeProvider>
        <MotionProbe />
      </ThemeProvider>,
    );

  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockReturnValue(
        new Promise((resolve, reject) => Object.assign(initial, { resolve, reject })),
      );
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((
      _event: string,
      listener: (value: boolean) => void,
    ) => {
      emit.change = listener;
      return { remove };
    }) as typeof AccessibilityInfo.addEventListener);
  });
  afterEach(() => jest.restoreAllMocks());

  it('reads the setting when the provider mounts', async () => {
    await renderProbes();
    expect(screen.getByTestId('motion')).toHaveTextContent('false');
    await act(async () => initial.resolve(true));
    expect(screen.getByTestId('motion')).toHaveTextContent('true');
  });

  it('keeps a change that arrives before the first read finishes', async () => {
    await renderProbes();
    await act(async () => emit.change(true));
    await act(async () => initial.resolve(false));
    expect(screen.getByTestId('motion')).toHaveTextContent('true');
  });

  it('stays false when the platform cannot tell', async () => {
    await renderProbes();
    await act(async () => initial.reject(new Error('unavailable')));
    expect(screen.getByTestId('motion')).toHaveTextContent('false');
  });

  it('subscribes once for all consumers and unsubscribes on unmount', async () => {
    const { unmount } = await render(
      <ThemeProvider>
        <MotionProbe />
        <MotionProbe />
      </ThemeProvider>,
    );
    expect(AccessibilityInfo.addEventListener).toHaveBeenCalledTimes(1);
    await unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});

describe('useStyles', () => {
  it('runs the factory once per theme, however many components use it', async () => {
    const factory = jest.fn((theme: typeof lightTheme) =>
      StyleSheet.create({ box: { padding: theme.space.m } }),
    );
    const Box = () => <View style={useStyles(factory).styles.box} />;
    const boxes = Array.from({ length: 20 }, (_, i) => <Box key={i} />);
    const { rerender } = await render(<ThemeProvider mode="light">{boxes}</ThemeProvider>);
    expect(factory).toHaveBeenCalledTimes(1);
    await rerender(<ThemeProvider mode="dark">{boxes}</ThemeProvider>);
    await rerender(<ThemeProvider mode="light">{boxes}</ThemeProvider>);
    expect(factory).toHaveBeenCalledTimes(2);
  });
});
