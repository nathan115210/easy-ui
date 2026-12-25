import { darkTheme, lightTheme } from '@easy-ui/tokens/native';
import { render, screen } from '@testing-library/react-native';
import { Text, useColorScheme } from 'react-native';
import { ThemeProvider, useTheme } from './theme';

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
