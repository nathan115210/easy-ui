import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { Card } from './Card.js';

describe('Card', () => {
  it('renders a base surface div by default', () => {
    render(<Card data-testid="c">Content</Card>);
    const card = screen.getByTestId('c');
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveClass('easy-card', 'easy-card--padding-m');
  });

  it('renders an elevated article', () => {
    render(
      <Card surface="elevated" as="article" padding="l" aria-label="Order 42">
        Order
      </Card>,
    );
    const card = screen.getByRole('article', { name: 'Order 42' });
    expect(card).toHaveClass('easy-card--elevated', 'easy-card--padding-l');
  });

  it('renders an interactive link when href is given', () => {
    render(
      <Card surface="interactive" href="/meals/1">
        Salmon bowl
      </Card>,
    );
    const link = screen.getByRole('link', { name: 'Salmon bowl' });
    expect(link).toHaveAttribute('href', '/meals/1');
    expect(link).toHaveClass('easy-card--interactive');
  });

  it('renders an interactive button when onClick is given', async () => {
    const onClick = vi.fn();
    render(
      <Card surface="interactive" onClick={onClick}>
        Pick up
      </Card>,
    );
    const button = screen.getByRole('button', { name: 'Pick up' });
    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('keeps asChild={false} out of the DOM', () => {
    render(
      <>
        <Card surface="interactive" asChild={false} href="/a">
          Link
        </Card>
        <Card surface="interactive" asChild={false} onClick={() => {}}>
          Button
        </Card>
      </>,
    );
    expect(screen.getByRole('link').getAttributeNames()).not.toContain('aschild');
    expect(screen.getByRole('button').getAttributeNames()).not.toContain('aschild');
  });

  it('renders static surfaces on the server', () => {
    expect(renderToString(<Card surface="elevated">x</Card>)).toContain('easy-card--elevated');
  });
});

describe('Card asChild', () => {
  it('styles the child element as an interactive card', () => {
    render(
      <Card surface="interactive" asChild padding="l">
        <a href="/menu/1">Menu</a>
      </Card>,
    );
    const link = screen.getByRole('link', { name: 'Menu' });
    expect(link).toHaveClass('easy-card', 'easy-card--interactive', 'easy-card--padding-l');
    expect(link).toHaveAttribute('href', '/menu/1');
  });
});
