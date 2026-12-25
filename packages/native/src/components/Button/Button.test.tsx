import { darkTheme, lightTheme } from '@easy-ui/tokens/native';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTheme } from '../../test-utils';
import { Button } from './Button';
import { buttonVariants } from './Button.types';

describe('Button (native)', () => {
  it('exposes the button role and label', async () => {
    await renderWithTheme(<Button>Order now</Button>);
    expect(screen.getByRole('button', { name: 'Order now' })).toBeOnTheScreen();
  });

  it('calls onPress', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Button onPress={onPress}>Pay</Button>);
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is disabled and does not call onPress', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <Button disabled onPress={onPress}>
        Pay
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('announces busy while loading and shows a spinner', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <Button loading onPress={onPress}>
        Pay
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeBusy();
    expect(screen.getByTestId('easy-button-spinner')).toBeOnTheScreen();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it.each(buttonVariants)('renders the %s variant', async (variant) => {
    await renderWithTheme(<Button variant={variant}>Label</Button>);
    expect(screen.getByRole('button', { name: 'Label' })).toBeOnTheScreen();
  });

  it('uses semantic brand tokens in light and dark', async () => {
    const { unmount } = await renderWithTheme(<Button>Go</Button>, 'light');
    expect(screen.getByRole('button')).toHaveStyle({
      backgroundColor: lightTheme.color.background.brand,
    });
    expect(screen.getByText('Go')).toHaveStyle({ color: lightTheme.color.text.onBrand });
    await unmount();
    await renderWithTheme(<Button>Go</Button>, 'dark');
    expect(screen.getByRole('button')).toHaveStyle({
      backgroundColor: darkTheme.color.background.brand,
    });
  });

  it('keeps a 44pt touch target for small buttons', async () => {
    await renderWithTheme(<Button size="small">Edit</Button>);
    expect(screen.getByRole('button').props.hitSlop).toBe(6);
  });
});
