import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  useCallback,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefCallback,
} from 'react';
import { cx } from './cx.js';

type AnyProps = Record<string, unknown>;

export interface SlotProps<T extends HTMLElement = HTMLElement> extends HTMLAttributes<T> {
  children?: ReactNode;
  ref?: Ref<T>;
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

/** Stable across renders: React detaches and re-attaches a ref whenever its callback changes. */
function useComposedRef<T>(first?: Ref<T>, second?: Ref<T>): Ref<T> | undefined {
  const both = useCallback((node: T | null) => composeRefs(first, second)(node), [first, second]);
  return first && second ? both : (first ?? second);
}

/**
 * The one element an `asChild` component renders. A server component can pass it as a lazy reference (an async child, or
 * any child on a large page), which `Children` resolves and `isValidElement` alone would reject.
 */
export function onlyElement<P>(children: ReactNode): ReactElement<P> {
  const [child, ...others] = Children.toArray(children);
  if (others.length > 0 || !isValidElement<P>(child) || child.type === Fragment) {
    throw new Error('Easy Design System: asChild expects exactly one React element child.');
  }
  return child;
}

/**
 * Renders its single child element with the slot's props merged in (the `asChild` pattern).
 * - `className` is joined (slot first), `style` is shallow-merged (child wins).
 * - Event handlers compose: the child's runs first; the slot's is skipped if the child called preventDefault().
 * - Refs compose. Any other prop set on the child wins over the slot's, unless its value is undefined.
 */
export function Slot<T extends HTMLElement = HTMLElement>({
  children,
  ref,
  ...slotProps
}: SlotProps<T>) {
  const child = onlyElement<AnyProps & { ref?: Ref<T> }>(children);
  const childProps = child.props;
  const mergedRef = useComposedRef(ref, childProps.ref);
  const merged: AnyProps = { ...slotProps };

  for (const [key, childValue] of Object.entries(childProps)) {
    if (childValue === undefined) continue;
    const slotValue = merged[key];
    merged[key] =
      /^on[A-Z]/.test(key) && typeof slotValue === 'function' && typeof childValue === 'function'
        ? (event: { defaultPrevented?: boolean }, ...args: unknown[]) => {
            childValue(event, ...args);
            if (!event?.defaultPrevented) slotValue(event, ...args);
          }
        : childValue;
  }
  merged.className =
    cx(slotProps.className, childProps.className as string | undefined) || undefined;
  if (slotProps.style || childProps.style) {
    merged.style = { ...slotProps.style, ...(childProps.style as CSSProperties | undefined) };
  }
  merged.ref = mergedRef;

  return cloneElement(child, merged);
}
