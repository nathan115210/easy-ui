'use client';

import { cloneElement, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { t } from '../../labels/index.js';
import { cx } from '../../utils/cx.js';
import { onlyElement, Slot } from '../../utils/Slot.js';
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
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) event.preventDefault();
    else onClick?.(event);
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
    const child = onlyElement<HTMLAttributes<HTMLElement>>(children);
    const blocked = loading || disabled;
    // Replaces the child's own handlers: a router link would otherwise navigate before the button can stop it.
    const block = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    };
    const blockedProps = blocked && {
      onClick: block,
      onAuxClick: block,
      // A loading button keeps focus so the busy state is announced.
      ...(!loading && { tabIndex: -1 }),
    };
    return (
      <Slot<HTMLButtonElement>
        {...rest}
        ref={ref}
        aria-disabled={blocked || undefined}
        aria-busy={loading || undefined}
        onClick={onClick}
        className={classes}
      >
        {cloneElement(child, blockedProps || undefined, content(child.props.children))}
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
