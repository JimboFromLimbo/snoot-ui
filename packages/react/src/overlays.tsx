/**
 * Menus, hover cards, groups and toggles. No state or effects: all are server components. The
 * menu keyboard, context-menu placement and hover-card polyfill come from enhance() in
 * @snootui/core, so they work the same for React and plain HTML.
 */
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx.js";

type MenuProps = HTMLAttributes<HTMLDivElement> & {
  id: string;
  /** Accessible name. */
  label: string;
};

/**
 * A dropdown or context menu. Open it with a trigger such as
 * `<Button popoverTarget={id} aria-haspopup="menu">`, or wrap content in ContextMenuArea.
 */
export function Menu({ id, label, className, ...rest }: MenuProps) {
  return (
    <div
      id={id}
      className={cx("sn-popover sn-menu", className)}
      popover="auto"
      role="menu"
      aria-label={label}
      {...rest}
    />
  );
}

type MenuItemProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "negative";
  /** A keyboard hint shown at the end, e.g. "⌘D". */
  shortcut?: ReactNode;
  /** Keep the menu open after this item is chosen. */
  keepOpen?: boolean;
};

export function MenuItem({ tone, shortcut, keepOpen, children, ...rest }: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      data-tone={tone}
      data-keep-open={keepOpen ? "" : undefined}
      {...rest}
    >
      {children}
      {shortcut ? <kbd className="sn-kbd">{shortcut}</kbd> : null}
    </button>
  );
}

type CheckItemProps = Omit<MenuItemProps, "tone"> & {
  /** Starting state; enhance() flips aria-checked on click. Read it in your onClick. */
  defaultChecked?: boolean;
};

export function MenuCheckboxItem({ defaultChecked, keepOpen, ...rest }: CheckItemProps) {
  return (
    <MenuItem
      role="menuitemcheckbox"
      aria-checked={defaultChecked ? "true" : "false"}
      keepOpen={keepOpen}
      {...rest}
    />
  );
}

/** One of several; enhance() keeps one checked per MenuGroup (or per menu). */
export function MenuRadioItem({ defaultChecked, ...rest }: CheckItemProps) {
  return (
    <MenuItem role="menuitemradio" aria-checked={defaultChecked ? "true" : "false"} {...rest} />
  );
}

export function MenuGroup({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      {children}
    </div>
  );
}

export function MenuSeparator() {
  return <hr />;
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <p className="sn-menu-label">{children}</p>;
}

type ContextMenuAreaProps = HTMLAttributes<HTMLDivElement> & { menu: string };

/** Right-click (or the menu key) inside opens Menu `menu` at the pointer. Focusable by default. */
export function ContextMenuArea({ menu, tabIndex = 0, ...rest }: ContextMenuAreaProps) {
  return <div data-sn-contextmenu={menu} tabIndex={tabIndex} {...rest} />;
}

type HoverCardProps = HTMLAttributes<HTMLDivElement> & { id: string };

/**
 * Rich preview shown when the pointer or focus rests on an invoker carrying
 * `interestfor={id}` (native where supported, polyfilled by enhance()).
 */
export function HoverCard({ id, className, ...rest }: HoverCardProps) {
  return (
    <div id={id} className={cx("sn-popover sn-hovercard", className)} popover="auto" {...rest} />
  );
}

type ButtonGroupProps = HTMLAttributes<HTMLDivElement> & {
  label: string;
  vertical?: boolean;
};

export function ButtonGroup({ label, vertical, className, ...rest }: ButtonGroupProps) {
  return (
    <div
      className={cx("sn-button-group", className)}
      role="group"
      aria-label={label}
      data-orientation={vertical ? "vertical" : undefined}
      {...rest}
    />
  );
}

type InputGroupProps = Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  prefix?: ReactNode;
  suffix?: ReactNode;
};

/** An input with adornments inside one bordered box. Props go to the input. */
export function InputGroup({ prefix, suffix, className, ...rest }: InputGroupProps) {
  return (
    <div className={cx("sn-input-group", className)}>
      {prefix}
      <input {...rest} />
      {suffix}
    </div>
  );
}

type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { children: ReactNode };

/**
 * A two-state toggle built on a native checkbox: form value, keyboard and controlled or
 * uncontrolled use (checked / defaultChecked + onChange) with no client JS.
 */
export function Toggle({ children, className, ...rest }: ToggleProps) {
  return (
    <label className={cx("sn-toggle", className)}>
      <input type="checkbox" {...rest} />
      {children}
    </label>
  );
}

const NONE: readonly never[] = [];

type ToggleGroupProps<T extends string> = {
  label: string;
  name: string;
  options: ReadonlyArray<{ value: T; label: ReactNode }>;
  value?: readonly T[];
  defaultValue?: readonly T[];
  onChange?: (value: T[]) => void;
};

/** Several on at once: the segmented look with checkboxes instead of radios. */
export function ToggleGroup<T extends string>({
  label,
  name,
  options,
  value,
  defaultValue = NONE,
  onChange,
}: ToggleGroupProps<T>) {
  return (
    <fieldset className="sn-segmented">
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input
            type="checkbox"
            name={name}
            value={o.value}
            {...(value === undefined
              ? { defaultChecked: defaultValue.includes(o.value) }
              : { checked: value.includes(o.value) })}
            onChange={
              onChange
                ? (e) =>
                    onChange(
                      e.currentTarget.checked
                        ? [...(value ?? []), o.value]
                        : (value ?? []).filter((v) => v !== o.value),
                    )
                : undefined
            }
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}
