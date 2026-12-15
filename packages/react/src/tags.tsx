"use client";
import { splitTags, tagAction } from "@snootui/core/tags";
import { type ClipboardEvent, type InputHTMLAttributes, type KeyboardEvent, useState } from "react";
import { cx } from "./cx.js";

type TagInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange"
> & {
  /** Names the list of tags for screen readers. */
  label: string;
  /** Form name for the hidden inputs, one per tag. */
  name?: string;
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
};

const NONE: string[] = [];

/**
 * Tags with React state. Key rules (Enter or comma adds, Backspace on empty removes) come from
 * @snootui/core's tagAction, so it behaves like the plain-HTML version; handled events are
 * defaultPrevented, so enhance() leaves them alone.
 */
export function TagInput({
  label,
  name = "tags",
  value,
  defaultValue = NONE,
  onChange,
  className,
  ...rest
}: TagInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const [text, setText] = useState("");
  const tags = value ?? inner;

  const set = (next: string[]) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const add = (raw: string) => set([...new Set([...tags, ...splitTags(raw)])]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const action = tagAction(event.key, text);
    if (!action) return;
    event.preventDefault();
    if (action === "add") {
      add(text);
      setText("");
    } else if (tags.length) set(tags.slice(0, -1));
  };
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text");
    if (splitTags(pasted).length < 2) return;
    event.preventDefault();
    add(pasted);
  };

  return (
    <div className={cx("sn-tags", className)}>
      <ul className="sn-tags-list" aria-label={label}>
        {tags.map((tag) => (
          <li key={tag} className="sn-chip">
            <span>{tag}</span>
            <button
              type="button"
              data-remove=""
              aria-label={`Remove ${tag}`}
              onClick={(event) => {
                event.preventDefault();
                set(tags.filter((t) => t !== tag));
                event.currentTarget
                  .closest(".sn-tags")
                  ?.querySelector<HTMLInputElement>(".sn-tags-input")
                  ?.focus();
              }}
            >
              ×
            </button>
            <input type="hidden" name={name} value={tag} />
          </li>
        ))}
      </ul>
      <input
        className="sn-tags-input"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        {...rest}
      />
    </div>
  );
}
