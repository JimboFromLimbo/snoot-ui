/**
 * Combobox and command palette. Server components: they render the docs markup and enhance()
 * from @snootui/core does the filtering, highlighting and choosing. A chosen value reaches
 * onChange (core fires change after setting it in a way React notices).
 */
import type { HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx.js";

type Option = string | { value: string; label?: ReactNode; keywords?: string; disabled?: boolean };

type ComboboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "role" | "list"> & {
  /** The input's id; the listbox is `${id}-list`. */
  id: string;
  options: ReadonlyArray<Option>;
  /** Names the list of options. */
  listLabel: string;
  /** Shown when nothing matches. */
  emptyText?: ReactNode;
};

export function Combobox({
  id,
  options,
  listLabel,
  emptyText = "No matches",
  className,
  ...rest
}: ComboboxProps) {
  const list = `${id}-list`;
  return (
    <div className="sn-combobox">
      <input
        className={cx("sn-input", className)}
        id={id}
        role="combobox"
        aria-controls={list}
        aria-expanded={false}
        aria-autocomplete="list"
        autoComplete="off"
        {...rest}
      />
      <div
        className="sn-popover sn-listbox"
        id={list}
        role="listbox"
        aria-label={listLabel}
        popover="manual"
      >
        {options.map((o) => {
          const opt = typeof o === "string" ? { value: o } : o;
          return (
            <div
              key={opt.value}
              role="option"
              aria-selected={false}
              data-value={opt.label === undefined ? undefined : opt.value}
              data-keywords={opt.keywords}
              aria-disabled={opt.disabled || undefined}
            >
              {opt.label ?? opt.value}
            </div>
          );
        })}
        <p className="sn-listbox-empty">{emptyText}</p>
      </div>
    </div>
  );
}

type CommandPaletteProps = Omit<HTMLAttributes<HTMLDialogElement>, "children"> & {
  id: string;
  /** Letter that opens it with ⌘ or Ctrl. Default "k". */
  hotkey?: string;
  placeholder?: string;
  emptyText?: ReactNode;
  children: ReactNode;
};

/** A modal command search. ⌘K/Ctrl+K opens it, or call showModal() on #id from a button. */
export function CommandPalette({
  id,
  hotkey = "k",
  placeholder = "Type a command or search…",
  emptyText = "No results",
  className,
  children,
  ...rest
}: CommandPaletteProps) {
  return (
    <dialog
      className={cx("sn-dialog sn-command", className)}
      id={id}
      data-hotkey={hotkey}
      // closedby is not in React's types yet.
      {...{ closedby: "any" }}
      aria-label="Command palette"
      {...rest}
    >
      <input
        role="combobox"
        aria-controls={`${id}-list`}
        aria-expanded
        aria-autocomplete="list"
        aria-label="Search commands"
        placeholder={placeholder}
        autoComplete="off"
        autoFocus
      />
      <div className="sn-listbox" id={`${id}-list`} role="listbox" aria-label="Commands">
        {children}
        <p className="sn-listbox-empty">{emptyText}</p>
      </div>
    </dialog>
  );
}

type CommandGroupProps = HTMLAttributes<HTMLDivElement> & { id: string; heading: ReactNode };

export function CommandGroup({ id, heading, children, ...rest }: CommandGroupProps) {
  return (
    <div role="group" aria-labelledby={id} {...rest}>
      <p className="sn-listbox-label" id={id}>
        {heading}
      </p>
      {children}
    </div>
  );
}

type CommandItemProps = HTMLAttributes<HTMLElement> & {
  /** Navigate here when chosen. Otherwise use onClick: choosing an item clicks it. */
  href?: string;
  keywords?: string;
  shortcut?: ReactNode;
};

export function CommandItem({ href, keywords, shortcut, children, ...rest }: CommandItemProps) {
  const body = (
    <>
      {children}
      {shortcut === undefined ? null : <kbd className="sn-kbd">{shortcut}</kbd>}
    </>
  );
  return href === undefined ? (
    <div role="option" aria-selected={false} data-keywords={keywords} {...rest}>
      {body}
    </div>
  ) : (
    <a role="option" aria-selected={false} href={href} data-keywords={keywords} {...rest}>
      {body}
    </a>
  );
}
