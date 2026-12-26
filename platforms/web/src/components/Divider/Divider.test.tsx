import { render, screen } from '@testing-library/react';
import { Divider } from './Divider.js';

describe('Divider', () => {
  it('renders a horizontal <hr> separator', () => {
    render(<Divider />);
    const separator = screen.getByRole('separator');
    expect(separator.tagName).toBe('HR');
    expect(separator).toHaveClass(
      'easy-divider',
      'easy-divider--horizontal',
      'easy-divider--subtle',
    );
  });

  it('renders a vertical separator with aria-orientation', () => {
    render(<Divider orientation="vertical" tone="default" />);
    const separator = screen.getByRole('separator');
    expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    expect(separator).toHaveClass('easy-divider--vertical', 'easy-divider--default');
  });

  it('removes decorative dividers from the accessibility tree', () => {
    render(
      <>
        <Divider decorative />
        <Divider decorative orientation="vertical" />
      </>,
    );
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });
});
