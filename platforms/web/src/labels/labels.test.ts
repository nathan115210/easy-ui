import { describe, expect, it } from 'vitest';
import { resolveLocale, t } from './index.js';

describe('labels', () => {
  it('returns English by default', () => {
    expect(t('loading')).toBe('Loading');
  });

  it('resolves regional tags to their language', () => {
    expect(resolveLocale('sv-SE')).toBe('sv');
    expect(t('error', 'zh-Hans-CN')).toBe('错误');
  });

  it('falls back to English for unsupported locales', () => {
    expect(t('required', 'xx')).toBe('required');
  });

  it.each(['constructor', '__proto__', 'toString'])('ignores the object key %s', (locale) => {
    expect(resolveLocale(locale)).toBe('en');
    expect(t('loading', locale)).toBe('Loading');
  });
});
