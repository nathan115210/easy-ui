import { lazy, Suspense, type ComponentType, type ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button.js';
import { buttonVariants } from './Button.types.js';

describe('Button', () => {
  it('renders a native button with type="button" by default', () => {
    render(<Button>Order now</Button>);
    const button = screen.getByRole('button', { name: 'Order now' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('easy-button', 'easy-button--primary');
  });

  it.each(buttonVariants)('applies the %s variant class', (variant) => {
    render(<Button variant={variant}>Label</Button>);
    expect(screen.getByRole('button')).toHaveClass(`easy-button--${variant}`);
  });

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Pay</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Pay
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('stays focusable, announces busy state and ignores clicks while loading', async () => {
    const onClick = vi.fn();
    render(
      <Button loading locale="sv-SE" onClick={onClick}>
        Pay
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAccessibleName('Pay Laddar');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    button.focus();
    expect(button).toHaveFocus();
  });

  it('hides icons from assistive technology', () => {
    render(
      <Button leadingIcon={<svg data-testid="lead" />} trailingIcon={<svg data-testid="trail" />}>
        Next
      </Button>,
    );
    expect(screen.getByTestId('lead').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('trail').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button')).toHaveAccessibleName('Next');
  });

  it('forwards ref and native attributes', () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(
      <Button ref={ref} type="submit" fullWidth size="large" data-testid="b">
        Submit
      </Button>,
    );
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toHaveAttribute('type', 'submit');
    expect(ref.current).toHaveClass('easy-button--full-width', 'easy-button--size-large');
  });
});

describe('Button asChild', () => {
  it('renders the child link with button styling and the label inside', () => {
    render(
      <Button asChild variant="secondary" leadingIcon={<svg />}>
        <a href="/checkout">Checkout</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Checkout' });
    expect(link).toHaveAttribute('href', '/checkout');
    expect(link).toHaveClass('easy-button', 'easy-button--secondary');
    expect(link).not.toHaveAttribute('type');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it.each([
    ['disabled', { disabled: true }, '-1'],
    ['loading', { loading: true }, null],
  ])('blocks the button and the child handlers while %s', (_, props, tabIndex) => {
    const handlers = { button: vi.fn(), child: vi.fn(), aux: vi.fn(), ancestor: vi.fn() };
    render(
      <div onClick={handlers.ancestor}>
        <Button asChild {...props} onClick={handlers.button}>
          <a href="/x" onClick={handlers.child} onAuxClick={handlers.aux}>
            Go
          </a>
        </Button>
      </div>,
    );
    const link = screen.getByRole('link', { name: /^Go/ });
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link.getAttribute('tabindex')).toBe(tabIndex);
    expect(fireEvent.click(link)).toBe(false); // default prevented: no navigation
    expect(fireEvent(link, new MouseEvent('auxclick', { bubbles: true, cancelable: true }))).toBe(
      false,
    );
    for (const handler of Object.values(handlers)) expect(handler).not.toHaveBeenCalled();
  });

  it('accepts a lazy child, as server components can pass it', async () => {
    const child = lazy(() =>
      Promise.resolve({ default: (<a href="/x">Go</a>) as unknown as ComponentType }),
    ) as unknown as ReactNode;
    render(
      <Suspense>
        <Button asChild>{child}</Button>
      </Suspense>,
    );
    expect(await screen.findByRole('link', { name: 'Go' })).toHaveClass('easy-button');
  });

  it('runs both handlers when it is active', () => {
    const calls: string[] = [];
    render(
      <Button asChild onClick={() => calls.push('button')}>
        <a href="#x" onClick={() => calls.push('child')}>
          Go
        </a>
      </Button>,
    );
    fireEvent.click(screen.getByRole('link', { name: 'Go' }));
    expect(calls).toEqual(['child', 'button']);
  });
});
