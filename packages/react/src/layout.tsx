/**
 * App frame and scrolling. No state or effects: server components, same markup as the docs.
 */
import type { CSSProperties, DetailsHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx.js";

/** A sidebar beside the content, stacked on narrow screens. Children: <Sidebar>, then <main>. */
export function Shell({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("sn-shell", className)} {...rest} />;
}

type SidebarProps = HTMLAttributes<HTMLElement> & { label: string };

/** A labelled nav landmark. Mark the current link with aria-current="page". */
export function Sidebar({ label, className, ...rest }: SidebarProps) {
  return <nav className={cx("sn-sidebar", className)} aria-label={label} {...rest} />;
}

type SidebarSectionProps = DetailsHTMLAttributes<HTMLDetailsElement> & { title: ReactNode };

/** A collapsible group of links, on native <details>. */
export function SidebarSection({ title, className, children, ...rest }: SidebarSectionProps) {
  return (
    <details className={cx("sn-sidebar-section", className)} {...rest}>
      <summary>{title}</summary>
      {children}
    </details>
  );
}

export function SidebarLabel({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cx("sn-sidebar-label", className)} {...rest} />;
}

type ScrollAreaProps = HTMLAttributes<HTMLDivElement> & {
  /** Names the region, so keyboard users know what they are scrolling. */
  label: string;
  axis?: "y" | "x";
  /** Vertical limit before it scrolls, e.g. "240px". */
  maxHeight?: string;
};

/** A focusable scroll box with themed scrollbars and edge shadows. */
export function ScrollArea({ label, axis, maxHeight, className, style, ...rest }: ScrollAreaProps) {
  return (
    <div
      className={cx("sn-scroll", className)}
      data-axis={axis === "x" ? "x" : undefined}
      // A scroll container must be focusable so the keyboard can scroll it.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      role="region"
      aria-label={label}
      style={
        (maxHeight === undefined
          ? style
          : { "--sn-scroll-max-height": maxHeight, ...style }) as CSSProperties
      }
      {...rest}
    />
  );
}
