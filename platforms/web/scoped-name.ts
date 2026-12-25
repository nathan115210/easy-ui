import { basename } from 'node:path';

/**
 * Deterministic, readable CSS Module class names shared by build, tests and Storybook:
 *   Button.module.css `.root` → `easy-button`, `.primary` → `easy-button--primary`.
 */
export function easyScopedName(local: string, filename: string): string {
  const component = basename(filename)
    .replace(/\.module\.css(\?.*)?$/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
  return local === 'root' ? `easy-${component}` : `easy-${component}--${local}`;
}
