import { render, screen } from '@testing-library/react';
import { createElement as h } from 'react';
import { describe, expect, it } from 'vitest';
import * as icons from './dist/react/index.js';

const components = Object.entries(icons).filter(([name]) => name.endsWith('Icon'));

describe('@nathan115210/icons/react', () => {
  it('exports one component per source SVG', () => {
    expect(components.map(([name]) => name).sort()).toEqual([
      'AlertCircleIcon',
      'CheckIcon',
      'ChevronRightIcon',
      'CloseIcon',
      'InfoIcon',
      'SearchIcon',
    ]);
    expect(icons.iconNames).toHaveLength(6);
  });

  it.each(components)('%s is decorative by default and inherits currentColor', (_, Icon) => {
    const { container } = render(h(Icon));
    const svg = container.querySelector('svg');
    expect(svg).toHaveProperty('nodeName', 'svg');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('viewBox')).toBe('0 0 32 32');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('becomes an accessible image when titled', () => {
    render(h(icons.CheckIcon, { title: 'Done', size: 32 }));
    const img = screen.getByRole('img', { name: 'Done' });
    expect(img.getAttribute('width')).toBe('32');
  });
});
