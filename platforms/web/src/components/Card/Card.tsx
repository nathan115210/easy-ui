import type { Ref } from 'react';
import { cx } from '../../utils/cx.js';
import { Slot } from '../../utils/Slot.js';
import styles from './Card.module.css';
import type {
  CardAsChildProps,
  CardButtonProps,
  CardLinkProps,
  CardProps,
  CardStaticProps,
} from './Card.types.js';

const isAsChild = (props: CardProps): props is CardAsChildProps =>
  props.surface === 'interactive' && 'asChild' in props && props.asChild === true;

const isLink = (props: CardProps): props is CardLinkProps =>
  props.surface === 'interactive' && typeof props.href === 'string';

const isButton = (props: CardProps): props is CardButtonProps =>
  props.surface === 'interactive' && props.href === undefined && !isAsChild(props);

/**
 * Content surface. `interactive` renders a real <a> (href), <button> (onClick) or your own element (asChild,
 * e.g. a router Link), so keyboard and screen-reader behaviour come from the platform. Server-component safe.
 */
export function Card(props: CardProps) {
  const classes = (surface: string, padding = 'm', className?: string) =>
    cx(styles.root, styles[surface], styles[`padding-${padding}`], className);

  if (isAsChild(props)) {
    const { surface, padding, className, children, ref, asChild, ...rest } = props;
    return (
      <Slot {...rest} ref={ref} className={classes(surface, padding, className)}>
        {children}
      </Slot>
    );
  }

  if (isLink(props)) {
    const { surface, padding, className, children, ref, asChild, ...rest } = props;
    return (
      <a {...rest} ref={ref} className={classes(surface, padding, className)}>
        {children}
      </a>
    );
  }

  if (isButton(props)) {
    const { surface, padding, className, children, ref, asChild, ...rest } = props;
    return (
      <button {...rest} ref={ref} type="button" className={classes(surface, padding, className)}>
        {children}
      </button>
    );
  }

  const {
    surface = 'base',
    padding,
    as: Element = 'div',
    className,
    children,
    ref,
    ...rest
  } = props as CardStaticProps;
  return (
    <Element
      {...rest}
      ref={ref as Ref<HTMLDivElement & HTMLLIElement>}
      className={classes(surface, padding, className)}
    >
      {children}
    </Element>
  );
}
