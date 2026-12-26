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

  it('ignores child props that are explicitly undefined', () => {
    render(
      <Slot tabIndex={-1} aria-disabled title="slot">
        <a href="/a" tabIndex={undefined} aria-disabled={undefined} title="child">
          A
        </a>
      </Slot>,
    );
    const link = screen.getByRole('link', { name: 'A' });
    expect(link).toHaveAttribute('tabindex', '-1');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('title', 'child');
  });

  it('does not re-attach unchanged refs when it renders again', () => {
    const slotRef = vi.fn();
    const childRef = vi.fn();
    const element = () => (
      <Slot ref={slotRef}>
        <a href="/a" ref={childRef}>
          A
        </a>
      </Slot>
    );
    const { rerender } = render(element());
    rerender(element());
    expect(slotRef).toHaveBeenCalledTimes(1);
    expect(childRef).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['text', 'text'],
    ['nothing', undefined],
    ['two elements', [<i key="1" />, <i key="2" />]],
    [
      'a fragment',
      <>
        <a href="/a">A</a>
      </>,
    ],
  ])('rejects %s', (_, children) => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(() => render(<Slot>{children}</Slot>)).toThrow(/exactly one React element/);
    } finally {
      spy.mockRestore();
    }
  });
});
