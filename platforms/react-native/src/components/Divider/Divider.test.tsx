import { darkTheme, lightTheme } from '@nathan115210/tokens/native';
import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../../test-utils';
import { Divider } from './Divider';

describe('Divider (native)', () => {
  it('renders a horizontal subtle separator', async () => {
    await renderWithTheme(<Divider testID="d" />);
    const divider = screen.getByTestId('d');
    expect(divider).toHaveProp('role', 'separator');
    expect(divider).toHaveStyle({ backgroundColor: lightTheme.color.border.medium, height: 1 });
  });

  it('renders a vertical default separator in dark mode', async () => {
    await renderWithTheme(<Divider testID="d" orientation="vertical" tone="default" />, 'dark');
    const divider = screen.getByTestId('d');
    expect(divider).toHaveProp('aria-orientation', 'vertical');
    expect(divider).toHaveStyle({ backgroundColor: darkTheme.color.border.default, width: 1 });
  });

  it('hides decorative dividers', async () => {
    await renderWithTheme(<Divider testID="d" decorative />);
    expect(screen.getByTestId('d', { includeHiddenElements: true })).toHaveProp('role', 'none');
  });
});
