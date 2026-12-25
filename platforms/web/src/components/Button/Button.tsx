'use client';

import {
  cloneElement,
  isValidElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { t } from '../../labels/index.js';
import { cx } from '../../utils/cx.js';
import { Slot } from '../../utils/Slot.js';
import styles from './Button.module.css';
import type { ButtonProps } from './Button.types.js';

export function Button({
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  asChild = false,
  leadingIcon,
  trailingIcon,
  loadingLabel,
  locale,
  type = 'button',
  className,
  children,
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  // aria-disabled (not `disabled`) keeps a loading button focusable so the busy state is announced.
  const blocked = loading || (asChild && disabled);
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (blocked) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const classes = cx(
    styles.root,
    styles[variant],
    styles[`size-${size}`],
    fullWidth && styles['full-width'],
    loading && styles.loading,
    className,
  );

  const content = (label: ReactNode) => (
    <>
      {loading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        leadingIcon && (
          <span className={styles.icon} aria-hidden="true">
            {leadingIcon}
          </span>
        )
      )}
      <span className={styles.label}>{label}</span>
      {trailingIcon && !loading && (
        <span className={styles.icon} aria-hidden="true">
          {trailingIcon}
        </span>
      )}
      {loading && <span className="easy-sr-only">{loadingLabel ?? t('loading', locale)}</span>}
    </>
  );

  if (asChild) {
    if (!isValidElement(children)) {
      throw new Error(
        'Easy Design System: <Button asChild> expects exactly one React element child.',
      );
    }
    const child = children as ReactElement<{ children?: ReactNode }>;
    return (
      <Slot
        {...rest}
        ref={ref as never}
        aria-disabled={blocked || undefined}
        aria-busy={loading || undefined}
        onClick={handleClick as never}
        className={classes}
      >
        {cloneElement(child, undefined, content(child.props.children))}
      </Slot>
    );
  }

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={classes}
    >
      {content(children)}
    </button>
  );
}
