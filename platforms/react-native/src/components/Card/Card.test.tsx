import { darkTheme, lightTheme } from '@nathan115210/tokens/native';
import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { renderWithTheme } from '../../test-utils';
import { Card } from './Card';
import type { CardProps } from './Card.types';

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

  it('forwards onFocus and onBlur and shows the focus ring', async () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    await renderWithTheme(
      <Card surface="interactive" onPress={jest.fn()} onFocus={onFocus} onBlur={onBlur} />,
    );
    const card = screen.getByRole('button');
    await fireEvent(card, 'focus');
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(card).toHaveStyle({ outlineColor: lightTheme.color.border.defaultFocus });
    await fireEvent(card, 'blur');
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('requires onPress for interactive cards and rejects it on static ones', () => {
    // @ts-expect-error interactive needs onPress
    const missing: CardProps = { surface: 'interactive' };
    // @ts-expect-error a static card would drop onPress
    const ignored: CardProps = { surface: 'base', onPress: jest.fn() };
    expect([missing, ignored]).toHaveLength(2);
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
