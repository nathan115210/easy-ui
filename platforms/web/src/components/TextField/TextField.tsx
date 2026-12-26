import { useId } from 'react';
import { t } from '../../labels/index.js';
import { cx } from '../../utils/cx.js';
import styles from './TextField.module.css';
import type { TextFieldProps } from './TextField.types.js';

export function TextField({
  label,
  hint,
  error,
  disabled = false,
  required = false,
  leading,
  trailing,
  className,
  locale,
  id,
  type = 'text',
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: TextFieldProps) {
  // useId is SSR-stable, so server and client markup match.
  const generatedId = useId();
  const inputId = id ?? `easy-text-field-${generatedId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [ariaDescribedBy, hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div
      className={cx(styles.root, error && styles.invalid, disabled && styles.disabled, className)}
    >
      <label htmlFor={inputId} className={styles.label}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' *'}
          </span>
        )}
      </label>
      <div className={styles.control}>
        {leading && <span className={styles.slot}>{leading}</span>}
        <input
          {...rest}
          ref={ref}
          id={inputId}
          type={type}
          className={styles.input}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        {trailing && <span className={styles.slot}>{trailing}</span>}
      </div>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {/* Always mounted: screen readers only announce changes inside a live region they already know. */}
      <div className={styles.messages} aria-live="polite" aria-atomic="true">
        {error && (
          <p id={errorId} className={styles.error}>
            <svg
              className={styles['error-icon']}
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
            >
              <path
                fill="currentColor"
                d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1Zm0 9.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM8 4a1 1 0 0 0-1 1v3.5a1 1 0 0 0 2 0V5a1 1 0 0 0-1-1Z"
              />
            </svg>
            <span className="easy-sr-only">{t('error', locale)}: </span>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
