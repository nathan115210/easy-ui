import {
  Children,
  cloneElement,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefCallback,
} from 'react';
import { cx } from './cx.js';

type AnyProps = Record<string, unknown>;

export interface SlotProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/** Calls every ref; returns the cleanup-aware callback React 19 expects. */
export function composeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === 'function') return ref(node);
      if (ref) ref.current = node;
      return undefined;
    });
    return () => {
      refs.forEach((ref, i) => {
        const cleanup = cleanups[i];
        if (typeof cleanup === 'function') cleanup();
        else if (typeof ref === 'function') ref(null);
        else if (ref) ref.current = null;
      });
    };
  };
}

/**
 * Renders its single child element with the slot's props merged in (the `asChild` pattern).
 * - `className` is joined (slot first), `style` is shallow-merged (child wins).
 * - Event handlers compose: the child's runs first; the slot's is skipped if the child called preventDefault().
 * - Refs compose. Any other prop set on the child wins over the slot's.
 */
export function Slot({ children, ref, ...slotProps }: SlotProps) {
  const child = Children.count(children) === 1 ? Children.toArray(children)[0] : null;
  if (!isValidElement(child)) {
    throw new Error('Easy Design System: asChild expects exactly one React element child.');
  }
  const element = Children.only(children) as ReactElement<AnyProps & { ref?: Ref<HTMLElement> }>;
  const childProps = element.props;
  const merged: AnyProps = { ...slotProps, ...childProps };

  for (const key of Object.keys(slotProps)) {
    const slotValue = (slotProps as AnyProps)[key];
    const childValue = childProps[key];
    if (
      /^on[A-Z]/.test(key) &&
      typeof slotValue === 'function' &&
      typeof childValue === 'function'
    ) {
      merged[key] = (event: { defaultPrevented?: boolean }, ...args: unknown[]) => {
        childValue(event, ...args);
        if (!event?.defaultPrevented) slotValue(event, ...args);
      };
    }
  }
  merged.className =
    cx(slotProps.className, childProps.className as string | undefined) || undefined;
  if (slotProps.style || childProps.style) {
    merged.style = { ...slotProps.style, ...(childProps.style as CSSProperties | undefined) };
  }
  merged.ref = ref && childProps.ref ? composeRefs(ref, childProps.ref) : (ref ?? childProps.ref);

  return cloneElement(element, merged);
}
