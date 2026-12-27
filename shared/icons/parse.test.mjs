import { describe, expect, it } from 'vitest';
import { parseIcon, swiftPath } from './parse.mjs';

const svg = (body) => `<svg viewBox="0 0 32 32" fill="none">${body}</svg>`;

describe('parseIcon', () => {
  it('reads the name and every path', () => {
    expect(
      parseIcon('chevron-right.svg', svg('<path d="M1 2L3 4"/><path stroke="x" d="M5 6H7"/>')),
    ).toEqual({
      name: 'chevron-right',
      component: 'ChevronRightIcon',
      paths: ['M1 2L3 4', 'M5 6H7'],
    });
  });

  it.each([
    ['another grid', '<svg viewBox="0 0 24 24"><path d="M1 2"/></svg>', /viewBox/],
    ['no path', svg(''), /no <path>/],
    ['another element', svg('<circle r="2"/>'), /only <path>/],
    ['transform', svg('<path transform="scale(2)" d="M1 2"/>'), /transform/],
    ['an unreadable d', svg("<path d='M1 2'/>"), /cannot read/],
    ['relative commands', svg('<path d="M1 2l3 4"/>'), /unsupported path command/],
    ['a missing coordinate', svg('<path d="M1 2L3"/>'), /has 1 numbers/],
    ['a short curve', svg('<path d="M1 2C1 2 3 4"/>'), /has 4 numbers/],
  ])('rejects %s', (_, source, message) => {
    expect(() => parseIcon('bad.svg', source)).toThrow(message);
  });
});

describe('swiftPath', () => {
  it('draws every command and returns to the start after Z', () => {
    expect(swiftPath('M1 2 3 4H5V6C1 1 2 2 7.5 8ZH9')).toEqual([
      'path.move(to: p(1, 2))',
      'path.addLine(to: p(3, 4))',
      'path.addLine(to: p(5, 4))',
      'path.addLine(to: p(5, 6))',
      'path.addCurve(to: p(7.5, 8), control1: p(1, 1), control2: p(2, 2))',
      'path.closeSubpath()',
      'path.addLine(to: p(9, 2))',
    ]);
  });
});
