"use client";
import { nextTabIndex } from "@snootui/core/tabs";
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";

type Tab<T extends string> = { value: T; label: ReactNode; panel: ReactNode };

type TabsProps<T extends string> = {
  label: string;
  tabs: ReadonlyArray<Tab<T>>;
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
};

/**
 * WAI-ARIA tabs with React state. Keyboard rules come from @snootui/core's nextTabIndex so every
 * adapter behaves the same. Inactive panels are `hidden`, not unmounted, so switching is a
 * style change rather than a re-render of the panel tree.
 */
export function Tabs<T extends string>({
  label,
  tabs,
  value,
  defaultValue,
  onChange,
}: TabsProps<T>) {
  const id = useId();
  const [inner, setInner] = useState<T | undefined>(defaultValue ?? tabs[0]?.value);
  const selected = value ?? inner;
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const select = (v: T) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const next = nextTabIndex(event.key, index, tabs.length);
    const tab = next === null ? undefined : tabs[next];
    if (next === null || !tab) return;
    event.preventDefault();
    select(tab.value);
    refs.current[next]?.focus();
  };

  return (
    <div className="sn-tabs">
      <div role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button
            key={t.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={t.value === selected}
            tabIndex={t.value === selected ? 0 : -1}
            onClick={() => select(t.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.value}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={t.value !== selected}
        >
          {t.panel}
        </div>
      ))}
    </div>
  );
}
