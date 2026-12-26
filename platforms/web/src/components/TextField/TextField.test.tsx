import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { TextField } from './TextField.js';

describe('TextField', () => {
  it('associates the visible label with the input', () => {
    render(<TextField label="Delivery address" />);
    expect(screen.getByRole('textbox', { name: 'Delivery address' })).toBeInTheDocument();
  });

  it('links the hint via aria-describedby', () => {
    render(<TextField label="Phone" hint="We text you when the order is ready" />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'We text you when the order is ready',
    );
  });

  it('marks the field invalid and describes the error after the hint', () => {
    render(<TextField label="Email" hint="Used for receipts" error="Enter a valid email" />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Used for receipts Error: Enter a valid email');
    expect(input.closest('.easy-text-field')).toHaveClass('easy-text-field--invalid');
  });

  it('announces an error that appears later through a live region that was already there', () => {
    const { container, rerender } = render(<TextField label="Email" />);
    const region = container.querySelector('[aria-live="polite"]');
    expect(region).toBeEmptyDOMElement();
    rerender(<TextField label="Email" error="Enter a valid email" />);
    expect(container.querySelector('[aria-live="polite"]')).toBe(region);
    expect(region).toHaveTextContent('Error: Enter a valid email');
  });

  it('renders on the server', () => {
    expect(renderToString(<TextField label="Email" error="Required" />)).toContain('aria-invalid');
  });

  it('localizes the error prefix', () => {
    render(<TextField label="E-post" error="Ogiltig" locale="sv" />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Fel: Ogiltig');
  });

  it('keeps consumer aria-describedby ids', () => {
    render(
      <>
        <p id="extra">Extra</p>
        <TextField label="Code" hint="6 digits" aria-describedby="extra" />
      </>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Extra 6 digits');
  });

  it('supports disabled and required', () => {
    render(<TextField label="Name" disabled required />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toBeDisabled();
    expect(input).toBeRequired();
  });

  it('is controllable and forwards ref', async () => {
    const onChange = vi.fn();
    const ref = { current: null as HTMLInputElement | null };
    render(<TextField label="Note" ref={ref} onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'Hi');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(ref.current?.value).toBe('Hi');
  });

  it('renders leading and trailing slots', () => {
    render(<TextField label="Price" leading={<span>SEK</span>} trailing={<span>/ kg</span>} />);
    expect(screen.getByText('SEK')).toBeInTheDocument();
    expect(screen.getByText('/ kg')).toBeInTheDocument();
  });

  it('uses a provided id', () => {
    render(<TextField label="Street" id="street" hint="h" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'street');
    expect(screen.getByText('h')).toHaveAttribute('id', 'street-hint');
  });
});
