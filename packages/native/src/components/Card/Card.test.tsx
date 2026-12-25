import { darkTheme, lightTheme } from '@easy-ui/tokens/native';
import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { renderWithTheme } from '../../test-utils';
import { Card } from './Card';

describe('Card (native)', () => {
  it('renders a base surface', async () => {
    await renderWithTheme(
      <Card testID="card">
        <Text>Order</Text>
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveStyle({
      backgroundColor: lightTheme.color.background.elevated,
      borderColor: lightTheme.color.border.medium,
      padding: lightTheme.space.l,
    });
  });

  it('applies elevation-md to elevated surfaces', async () => {
    await renderWithTheme(<Card testID="card" surface="elevated" padding="l" />, 'dark');
    expect(screen.getByTestId('card')).toHaveStyle({
      boxShadow: darkTheme.elevation.md.boxShadow,
      borderColor: darkTheme.color.border.elevated,
      padding: darkTheme.space.xl,
    });
  });

  it('is a pressable button when interactive', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <Card surface="interactive" onPress={onPress} accessibilityLabel="Salmon bowl">
        <Text>Salmon bowl</Text>
      </Card>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Salmon bowl' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('supports a link role and disabled state', async () => {
    await renderWithTheme(
      <Card
        surface="interactive"
        accessibilityRole="link"
        disabled
        onPress={jest.fn()}
        accessibilityLabel="Meal"
      />,
    );
    expect(screen.getByRole('link', { name: 'Meal' })).toBeDisabled();
  });
});
