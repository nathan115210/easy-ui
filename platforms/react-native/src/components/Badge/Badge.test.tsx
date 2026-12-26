import { darkTheme, lightTheme } from '@nathan115210/tokens/native';
import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../../test-utils';
import { Badge, badgeColors } from './Badge';
import { badgeEmphases, badgeTones } from './Badge.types';

describe('Badge (native)', () => {
  it('renders text with neutral subtle tokens by default', async () => {
    await renderWithTheme(<Badge>New</Badge>);
    expect(screen.getByText('New')).toHaveStyle({ color: lightTheme.color.text.default });
  });

  it.each(badgeTones.flatMap((tone) => badgeEmphases.map((e) => [tone, e] as const)))(
    'maps %s / %s to semantic tokens in both modes',
    (tone, emphasis) => {
      for (const theme of [lightTheme, darkTheme]) {
        const { backgroundColor, color } = badgeColors(theme, tone, emphasis);
        expect(Object.values(theme.color.background)).toContain(backgroundColor);
        expect(Object.values(theme.color.text)).toContain(color);
      }
    },
  );

  it('uses dark tokens in dark mode', async () => {
    await renderWithTheme(
      <Badge tone="warning" emphasis="bold">
        Late
      </Badge>,
      'dark',
    );
    expect(screen.getByText('Late')).toHaveStyle({ color: darkTheme.color.text.onWarningBold });
  });

  it('info uses the dedicated info tokens, not brand', () => {
    for (const theme of [lightTheme, darkTheme]) {
      expect(badgeColors(theme, 'info', 'subtle')).toEqual({
        backgroundColor: theme.color.background.informationSubtle,
        color: theme.color.text.info,
      });
      expect(badgeColors(theme, 'info', 'bold')).toEqual({
        backgroundColor: theme.color.background.informationBold,
        color: theme.color.text.onInformationBold,
      });
      expect(theme.color.background.informationBold).not.toBe(theme.color.background.brand);
    }
  });
});
