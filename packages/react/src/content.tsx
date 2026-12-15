/**
 * Display, navigation and data components. No state or effects: all are server components and
 * render the same markup as the plain-HTML docs examples.
 */
import type {
  AnchorHTMLAttributes,
  CSSProperties,
  DetailsHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from "react";
import { cx } from "./cx.js";

type Tone = "info" | "ok" | "review" | "negative";
type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  tone?: Tone;
  title?: ReactNode;
  icon?: ReactNode;
  /** role="alert" interrupts the screen reader; use it only for what needs attention now. */
  urgent?: boolean;
};

export function Alert({ tone, title, icon, urgent, className, children, ...rest }: AlertProps) {
  return (
    <div
      className={cx("sn-alert", className)}
      role={urgent ? "alert" : "status"}
      data-tone={tone}
      {...rest}
    >
      {icon}
      {title === undefined ? (
        children
      ) : (
        <div>
          <p className="sn-alert-title">{title}</p>
          {children}
        </div>
      )}
    </div>
  );
}

type BadgeProps = HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" };

/** A count, or a dot when empty. Pin it to a control inside BadgeHost. */
export function Badge({ tone, className, ...rest }: BadgeProps) {
  return <span className={cx("sn-badge", className)} data-tone={tone} data-numeric {...rest} />;
}

export function BadgeHost({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx("sn-badge-host", className)} {...rest} />;
}

type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** Accessible name, e.g. the person's full name. */
  name: string;
  /** Shown when there is no image, or when it fails to load. Defaults to the name's initials. */
  initials?: string;
  src?: string;
  size?: "s" | "l";
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

export function Avatar({
  name,
  initials = initialsOf(name),
  src,
  size,
  className,
  ...rest
}: AvatarProps) {
  return (
    <span
      className={cx("sn-avatar", className)}
      role="img"
      aria-label={name}
      data-size={size}
      {...rest}
    >
      {src ? <img src={src} alt={initials} loading="lazy" decoding="async" /> : initials}
    </span>
  );
}

export function AvatarGroup({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("sn-avatar-group", className)} {...rest} />;
}

type SeparatorProps = HTMLAttributes<HTMLElement> & { vertical?: boolean };

/** A plain <hr>, or a separator div when vertical or labelled. */
export function Separator({ vertical, className, children, ...rest }: SeparatorProps) {
  if (!vertical && children == null)
    return <hr className={cx("sn-separator", className)} {...rest} />;
  return (
    <div
      className={cx("sn-separator", className)}
      role="separator"
      aria-orientation={vertical ? "vertical" : undefined}
      {...rest}
    >
      {children}
    </div>
  );
}

type SpinnerProps = { label?: string; size?: "s" | "l"; className?: string };

export function Spinner({ label = "Loading", size, className }: SpinnerProps) {
  return (
    <span
      className={cx("sn-spinner", className)}
      role="status"
      aria-label={label}
      data-size={size}
    />
  );
}

export function Kbd({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cx("sn-kbd", className)} {...rest} />;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { quiet?: boolean };

/** target="_blank" adds an arrow announced as "opens in a new tab", and rel="noopener". */
export function Link({ quiet, className, rel, target, ...rest }: LinkProps) {
  // Content arrives through rest (children).
  return (
    // oxlint-disable-next-line jsx-a11y/anchor-has-content
    <a
      className={cx("sn-link", className)}
      data-tone={quiet ? "quiet" : undefined}
      target={target}
      rel={rel ?? (target === "_blank" ? "noopener" : undefined)}
      {...rest}
    />
  );
}

type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  icon?: ReactNode;
  title: ReactNode;
  action?: ReactNode;
};

export function EmptyState({ icon, title, action, className, children, ...rest }: EmptyStateProps) {
  return (
    <div className={cx("sn-empty", className)} {...rest}>
      {icon ? (
        <span className="sn-empty-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <h3 className="sn-empty-title">{title}</h3>
      {children ? <p>{children}</p> : null}
      {action}
    </div>
  );
}

type Crumb = { label: ReactNode; href?: string };

/** The last item is the current page; its href is optional. */
export function Breadcrumb({ items, label = "Breadcrumb" }: { items: Crumb[]; label?: string }) {
  return (
    <nav className="sn-breadcrumb" aria-label={label}>
      <ol>
        {items.map((item, i) => (
          // A trail is rebuilt per page, never reordered: position is its identity.
          // oxlint-disable-next-line react/no-array-index-key
          <li key={i}>
            <a href={item.href} aria-current={i === items.length - 1 ? "page" : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Pages to show: first, last, and `page` ± 1, with null for a gap. */
export function pageWindow(page: number, count: number): Array<number | null> {
  const out: Array<number | null> = [];
  for (let p = 1; p <= count; p++) {
    if (p === 1 || p === count || Math.abs(p - page) <= 1) out.push(p);
    else if (out[out.length - 1] !== null) out.push(null);
  }
  return out;
}

type PaginationProps = {
  page: number;
  count: number;
  /** URL for a page. Links keep pagination working with no client JS. */
  href: (page: number) => string;
  label?: string;
};

export function Pagination({ page, count, href, label = "Pagination" }: PaginationProps) {
  const edge = (to: number, text: string, aria: string) => (
    <li>
      {to < 1 || to > count ? (
        <span aria-disabled="true" aria-hidden="true">
          {text}
        </span>
      ) : (
        <a href={href(to)} aria-label={aria}>
          {text}
        </a>
      )}
    </li>
  );
  return (
    <nav className="sn-pagination" aria-label={label}>
      <ul>
        {edge(page - 1, "‹", "Previous page")}
        {pageWindow(page, count).map((p, i) => (
          <li key={p ?? `gap${i}`}>
            {p === null ? (
              <span>…</span>
            ) : (
              <a href={href(p)} aria-current={p === page ? "page" : undefined}>
                {p}
              </a>
            )}
          </li>
        ))}
        {edge(page + 1, "›", "Next page")}
      </ul>
    </nav>
  );
}

type TableProps = HTMLAttributes<HTMLTableElement> & {
  sticky?: boolean;
  zebra?: boolean;
  compact?: boolean;
  /** Applied to the scrolling wrap, e.g. a max block size for a sticky header. */
  wrapStyle?: HTMLAttributes<HTMLDivElement>["style"];
};

/** Children are the usual thead/tbody. Mark number cells with data-numeric. */
export function Table({ sticky, zebra, compact, wrapStyle, className, ...rest }: TableProps) {
  return (
    <div className="sn-table-wrap" style={wrapStyle}>
      <table
        className={cx("sn-table", className)}
        data-sticky={sticky ? "" : undefined}
        data-zebra={zebra ? "" : undefined}
        data-density={compact ? "compact" : undefined}
        {...rest}
      />
    </div>
  );
}

type AccordionProps = Omit<DetailsHTMLAttributes<HTMLDetailsElement>, "title"> & {
  title: ReactNode;
};

/** Native <details>. Give siblings the same `name` so only one is open at a time. */
export function Accordion({ title, className, children, ...rest }: AccordionProps) {
  return (
    <details className={cx("sn-accordion", className)} {...rest}>
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  );
}

type StatProps = HTMLAttributes<HTMLDivElement> & {
  label: ReactNode;
  value: ReactNode;
  /** How it moved, in words: "12% vs November". */
  delta?: ReactNode;
  trend?: "up" | "down";
  /** Whether the move is good news. Separate from trend: spending up is bad. */
  tone?: "good" | "bad";
};

/** A KPI tile. Put several in a .sn-grid. */
export function Stat({ label, value, delta, trend, tone, className, ...rest }: StatProps) {
  return (
    <div className={cx("sn-stat", className)} {...rest}>
      <span className="sn-stat-label">{label}</span>
      <span className="sn-stat-value" data-numeric>
        {value}
      </span>
      {delta === undefined ? null : (
        <span className="sn-stat-delta" data-trend={trend} data-tone={tone}>
          {delta}
        </span>
      )}
    </div>
  );
}

type StepsProps = Omit<HTMLAttributes<HTMLOListElement>, "children"> & {
  steps: ReactNode[];
  /** Index of the current step; the ones before it show as done. */
  current: number;
  vertical?: boolean;
};

export function Steps({ steps, current, vertical, className, ...rest }: StepsProps) {
  return (
    <ol
      className={cx("sn-steps", className)}
      data-orientation={vertical ? "vertical" : undefined}
      {...rest}
    >
      {steps.map((step, i) => (
        // Steps are positional: the index is the identity.
        // oxlint-disable-next-line react/no-array-index-key
        <li key={i} aria-current={i === current ? "step" : undefined}>
          {step}
        </li>
      ))}
    </ol>
  );
}

export function Timeline({ className, ...rest }: HTMLAttributes<HTMLOListElement>) {
  return <ol className={cx("sn-timeline", className)} {...rest} />;
}

type TimelineItemProps = HTMLAttributes<HTMLLIElement> & {
  /** Shown above the text. */
  time: ReactNode;
  /** Machine-readable date for the <time> element. */
  dateTime?: string;
  tone?: "ok" | "negative" | "info";
};

export function TimelineItem({ time, dateTime, tone, children, ...rest }: TimelineItemProps) {
  return (
    <li data-tone={tone} {...rest}>
      <time dateTime={dateTime}>{time}</time>
      <p>{children}</p>
    </li>
  );
}

type CarouselProps = HTMLAttributes<HTMLDivElement> & {
  /** Names the carousel region. */
  label: string;
  /** Width of each slide, e.g. "40%" to show several. Defaults to one per view. */
  itemWidth?: string;
};

/** Scroll-snap carousel; the browser draws the buttons and markers where it can. */
export function Carousel({ label, itemWidth, className, style, ...rest }: CarouselProps) {
  return (
    <div
      className={cx("sn-carousel", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      // A scroll container must be focusable so the keyboard can scroll it.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      style={
        (itemWidth === undefined
          ? style
          : { "--sn-carousel-item-width": itemWidth, ...style }) as CSSProperties
      }
      {...rest}
    />
  );
}

type CarouselItemProps = HTMLAttributes<HTMLElement> & {
  /** Names the slide and its marker, e.g. "2 of 4". */
  label: string;
  as?: "div" | "section" | "article";
};

export function CarouselItem({ label, as: Tag = "div", className, ...rest }: CarouselItemProps) {
  return (
    <Tag className={cx("sn-carousel-item", className)} role="group" aria-label={label} {...rest} />
  );
}
