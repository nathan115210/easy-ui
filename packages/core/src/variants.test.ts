import { describe, expect, it } from 'vitest';
import { buttonSizes, contracts } from './variants.js';

describe('contracts', () => {
  it('keeps the locked button sizes', () => {
    expect(buttonSizes).toEqual(['small', 'medium', 'large']);
  });

  it('has unique, kebab-free values per contract', () => {
    for (const values of Object.values(contracts)) {
      expect(new Set(values).size).toBe(values.length);
      for (const v of values) expect(v).toMatch(/^[a-z]+$/);
    }
  });
});
