import { cx } from '../../utils/cx.js';
import styles from './Badge.module.css';
import type { BadgeProps } from './Badge.types.js';

/** Server-component safe: no hooks, no event handlers. */
export function Badge({
  tone = 'neutral',
  emphasis = 'subtle',
  icon,
  className,
  children,
  ref,
  ...rest
}: BadgeProps) {
  return (
    <span {...rest} ref={ref} className={cx(styles.root, styles[`${tone}-${emphasis}`], className)}>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
