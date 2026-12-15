/**
 * Components with no state or effects. They render the same markup as the plain-HTML docs, so
 * they work in React Server Components and ship no client JavaScript there.
 */
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from "react";
import { cx } from "./cx.js";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "accent"
    | "positive"
    | "danger"
    | "ghost"
    | "icon";
  size?: "compact" | "large";
  /** Shorthand for size="compact". */
  compact?: boolean;
};

/** Icon buttons need an aria-label. Defaults to type="button" so it never submits by accident. */
export function Button({
  variant,
  size,
  compact,
  type = "button",
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx("sn-button", className)}
      data-variant={variant === "primary" ? undefined : variant}
      data-size={size ?? (compact ? "compact" : undefined)}
      {...rest}
    />
  );
}

type CardProps = HTMLAttributes<HTMLElement> & {
  hero?: boolean;
  as?: "section" | "article" | "div";
};

/** Use `hero` for the one accent panel on a screen. */
export function Card({ hero, as: Tag = "section", className, ...rest }: CardProps) {
  return (
    <Tag className={cx("sn-card", className)} data-tone={hero ? "hero" : undefined} {...rest} />
  );
}

type ChipProps = HTMLAttributes<HTMLSpanElement> & { tone?: "review" | "ok" | "negative" | "info" };

/** Read-only status label. Not clickable. */
export function Chip({ tone, className, ...rest }: ChipProps) {
  return <span className={cx("sn-chip", className)} data-tone={tone} {...rest} />;
}

type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  /** Mark the field optional after its label: `true` for "(optional)", or your own text. */
  optional?: ReactNode;
  children: ReactNode;
  className?: string;
};

/**
 * Wraps one input, select or textarea in its label. Invalid styling comes from native validation;
 * a `required` control gets an asterisk after the label.
 */
export function Field({ label, hint, optional, children, className }: FieldProps) {
  return (
    <label className={cx("sn-field", className)}>
      <span>
        {label}
        {optional ? (
          <>
            {" "}
            <span className="sn-field-optional">{optional === true ? "(optional)" : optional}</span>
          </>
        ) : null}
      </span>
      {children}
      {hint ? <span className="sn-field-hint">{hint}</span> : null}
    </label>
  );
}

/** A native checkbox styled as a switch: form value, keyboard and a11y for free. */
export function Switch({
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  // A checked checkbox already exposes its state; aria-checked would duplicate (ARIA in HTML).
  // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props
  return <input type="checkbox" role="switch" className={cx("sn-switch", className)} {...rest} />;
}

type SegmentedProps<T extends string> = {
  /** Accessible group name (rendered as a visually hidden legend). */
  label: string;
  name: string;
  options: ReadonlyArray<{ value: T; label: ReactNode }>;
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
};

/**
 * Radio-group segmented control. Works uncontrolled inside a plain <form> with no client JS;
 * pass value + onChange to control it.
 */
export function Segmented<T extends string>({
  label,
  name,
  options,
  value,
  defaultValue,
  onChange,
}: SegmentedProps<T>) {
  return (
    <fieldset className="sn-segmented">
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name={name}
            value={o.value}
            {...(value === undefined
              ? { defaultChecked: o.value === defaultValue }
              : { checked: o.value === value })}
            onChange={onChange ? () => onChange(o.value) : undefined}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

type ProgressProps = {
  /** 0–100, clamped. */
  value: number;
  label: string;
  tone?: "ok" | "close" | "over";
  big?: boolean;
};

/** The fill scales on the compositor, so frequent value updates never cause layout. */
export function Progress({ value, label, tone, big }: ProgressProps) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className="sn-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      data-tone={tone === "ok" ? undefined : tone}
      data-size={big ? "big" : undefined}
      style={{ "--value": v } as CSSProperties}
    >
      <span />
    </div>
  );
}

type SkeletonProps = { height?: number | string; className?: string };

export function Skeleton({ height, className }: SkeletonProps) {
  const h = typeof height === "number" ? `${height}px` : height;
  return (
    <div
      className={cx("sn-skeleton", className)}
      aria-hidden="true"
      style={h ? ({ "--h": h } as CSSProperties) : undefined}
    />
  );
}

type CopyButtonProps = Omit<ButtonProps, "onClick"> & {
  /** The text to copy. */
  text?: string;
  /** Or a selector for an input or element whose value or text to copy. */
  from?: string;
  /** Shown for two seconds after copying. Default "Copied". */
  copiedLabel?: string;
};

/** Copies to the clipboard through enhance(), announcing the result politely. */
export function CopyButton({
  text,
  from,
  copiedLabel,
  variant = "secondary",
  compact = true,
  ...rest
}: CopyButtonProps) {
  return (
    <Button
      variant={variant}
      compact={compact}
      data-sn="copy"
      data-copy={text}
      data-copy-from={from}
      data-copied={copiedLabel}
      aria-live="polite"
      {...rest}
    />
  );
}
