import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Slot } from './Slot.js';

describe('Slot', () => {
  it('merges className, style and refs onto the child', () => {
    const slotRef = createRef<HTMLElement>();
    const childRef = createRef<HTMLAnchorElement>();
    render(
      <Slot ref={slotRef} className="slot" style={{ color: 'red', margin: 1 }} data-slot="x">
        <a href="/a" ref={childRef} className="child" style={{ margin: 2 }}>
          A
        </a>
      </Slot>,
    );
    const link = screen.getByRole('link', { name: 'A' });
    expect(link).toHaveClass('slot', 'child');
    expect(link).toHaveAttribute('data-slot', 'x');
    expect(link.style.margin).toBe('2px');
    expect(link.style.color).toBe('red');
    expect(slotRef.current).toBe(link);
    expect(childRef.current).toBe(link);
  });

  it('runs the child handler first and skips the slot handler when prevented', () => {
    const calls: string[] = [];
    render(
      <Slot onClick={() => calls.push('slot')}>
        <button
          type="button"
          onClick={(e) => {
            calls.push('child');
            e.preventDefault();
          }}
        >
          B
        </button>
      </Slot>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(calls).toEqual(['child']);
  });

  it('rejects anything but one element', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Slot>text</Slot>)).toThrow(/exactly one React element/);
  });
});
