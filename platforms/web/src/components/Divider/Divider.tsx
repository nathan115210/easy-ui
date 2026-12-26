import type { Ref } from 'react';
import { cx } from '../../utils/cx.js';
import styles from './Divider.module.css';
import type { DividerProps } from './Divider.types.js';

export function Divider({
  orientation = 'horizontal',
  tone = 'subtle',
  decorative = false,
  className,
  ref,
  ...rest
}: DividerProps) {
  const classes = cx(styles.root, styles[orientation], styles[tone], className);

  if (orientation === 'horizontal') {
    return (
      <hr
        {...rest}
        ref={ref as Ref<HTMLHRElement>}
        className={classes}
        aria-hidden={decorative || undefined}
      />
    );
  }

  return (
    <div
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      className={classes}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : 'vertical'}
    />
  );
}
