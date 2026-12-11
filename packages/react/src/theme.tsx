import type { BuiltInTheme } from "@snootui/tokens";
import type { ReactNode } from "react";

type ThemeProps = {
  /** A built-in theme, or any name registered with registerTheme / loaded from CSS. */
  name?: BuiltInTheme | (string & {});
  scheme?: "light" | "dark";
  children: ReactNode;
};

/**
 * Theme a subtree. Renders one `display: contents` wrapper carrying the attributes, so it adds no
 * box to layout and custom properties still inherit. No hooks: works as a server component.
 */
export function Theme({ name, scheme, children }: ThemeProps) {
  return (
    <div data-theme={name} data-color-scheme={scheme} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
