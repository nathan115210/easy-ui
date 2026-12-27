import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { Badge } from './Badge.js';
import { badgeEmphases, badgeTones } from './Badge.types.js';

describe('Badge', () => {
  it('defaults to neutral subtle', () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText('New')).toHaveClass('easy-badge', 'easy-badge--neutral-subtle');
  });

  it.each(badgeTones.flatMap((tone) => badgeEmphases.map((emphasis) => [tone, emphasis] as const)))(
    'renders %s / %s',
    (tone, emphasis) => {
      render(
        <Badge tone={tone} emphasis={emphasis}>
          Label
        </Badge>,
      );
      expect(screen.getByText('Label')).toHaveClass(`easy-badge--${tone}-${emphasis}`);
    },
  );

  it('hides the icon from assistive technology', () => {
    render(<Badge icon={<svg data-testid="i" />}>Vegan</Badge>);
    expect(screen.getByTestId('i').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders on the server without a DOM', () => {
    expect(renderToString(<Badge tone="positive">Ready</Badge>)).toContain(
      'easy-badge--positive-subtle',
    );
  });
});
