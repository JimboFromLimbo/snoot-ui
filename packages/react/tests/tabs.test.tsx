import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { Tabs } from "../src/tabs";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("Tabs", () => {
  it("switches panels by click and arrow key", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    act(() =>
      root.render(
        <Tabs
          label="Views"
          tabs={[
            { value: "a", label: "A", panel: "panel a" },
            { value: "b", label: "B", panel: "panel b" },
          ]}
        />,
      ),
    );
    const [a, b] = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const panels = host.querySelectorAll<HTMLElement>('[role="tabpanel"]');
    expect(panels[1]!.hidden).toBe(true);

    act(() => b!.click());
    expect(b!.getAttribute("aria-selected")).toBe("true");
    expect(panels[0]!.hidden).toBe(true);

    act(() => {
      b!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(a!.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(a);
    root.unmount();
  });
});
