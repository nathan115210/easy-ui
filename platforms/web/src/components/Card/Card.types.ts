import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  MouseEventHandler,
  ReactElement,
  ReactNode,
  Ref,
} from 'react';

export const cardPaddings = ['none', 's', 'm', 'l'] as const;
export const cardSurfaces = ['base', 'elevated', 'interactive'] as const;

export type CardPadding = (typeof cardPaddings)[number];
export type CardSurface = (typeof cardSurfaces)[number];

interface CardCommonProps {
  /** Inner padding: s 8px · m 16px · l 24px. @default 'm' */
  padding?: CardPadding;
  children?: ReactNode;
}

/** Static container (`base` / `elevated`). */
export interface CardStaticProps extends CardCommonProps, HTMLAttributes<HTMLElement> {
  /** @default 'base' */
  surface?: 'base' | 'elevated';
  /** Semantic element. @default 'div' */
  as?: 'div' | 'article' | 'section' | 'li';
  ref?: Ref<HTMLElement>;
}

/** Interactive card rendered as a link. */
export interface CardLinkProps extends CardCommonProps, AnchorHTMLAttributes<HTMLAnchorElement> {
  surface: 'interactive';
  href: string;
  asChild?: false;
  ref?: Ref<HTMLAnchorElement>;
}

/** Interactive card rendered as a button (content must be phrasing content: text, spans, images). */
export interface CardButtonProps
  extends CardCommonProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  surface: 'interactive';
  href?: undefined;
  asChild?: false;
  onClick: MouseEventHandler<HTMLButtonElement>;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Interactive card rendered as your own element — typically a router link:
 * `<Card surface="interactive" asChild><Link href="/menu/1">…</Link></Card>`.
 */
export interface CardAsChildProps
  extends CardCommonProps, Omit<HTMLAttributes<HTMLElement>, 'children'> {
  surface: 'interactive';
  asChild: true;
  href?: undefined;
  /** Exactly one interactive element (`<a>`, router `<Link>`, `<button>`). */
  children: ReactElement;
  ref?: Ref<HTMLElement>;
}

export type CardProps = CardStaticProps | CardLinkProps | CardButtonProps | CardAsChildProps;
