// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button, Card, Chip, Progress, Segmented, Switch } from "../src/static";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("static components render the documented HTML on the server", () => {
  it("Button", () => {
    expect(html(<Button>Save</Button>)).toBe(
      '<button type="button" class="sn-button">Save</button>',
    );
    expect(
      html(
        <Button variant="danger" compact>
          Delete
        </Button>,
      ),
    ).toBe(
      '<button type="button" class="sn-button" data-variant="danger" data-size="compact">Delete</button>',
    );
    expect(
      html(
        <Button variant="positive" size="large">
          Approve
        </Button>,
      ),
    ).toBe(
      '<button type="button" class="sn-button" data-variant="positive" data-size="large">Approve</button>',
    );
  });

  it("Card and Chip", () => {
    expect(html(<Card hero>Hi</Card>)).toBe(
      '<section class="sn-card" data-tone="hero">Hi</section>',
    );
    expect(html(<Chip tone="review">Draft</Chip>)).toBe(
      '<span class="sn-chip" data-tone="review">Draft</span>',
    );
  });

  it("Progress clamps and exposes ARIA values", () => {
    const out = html(<Progress value={140} label="Budget" />);
    expect(out).toContain('aria-valuenow="100"');
    expect(out).toContain("--value:100");
  });

  it("Switch is a native checkbox", () => {
    expect(html(<Switch name="n" />)).toBe(
      '<input type="checkbox" role="switch" class="sn-switch" name="n"/>',
    );
  });

  it("Segmented is a radio group that works without client JS", () => {
    const out = html(
      <Segmented
        label="Range"
        name="r"
        defaultValue="m"
        options={[
          { value: "w", label: "Week" },
          { value: "m", label: "Month" },
        ]}
      />,
    );
    expect(out).toContain("<legend>Range</legend>");
    expect(out).toMatch(/<input type="radio" name="r" checked="" value="m"\/>/);
    expect(out).not.toMatch(/checked="" value="w"/);
  });
});

describe("Theme", () => {
  it("scopes a theme and scheme without adding a layout box", async () => {
    const { Theme } = await import("../src/theme");
    expect(
      html(
        <Theme name="terminal" scheme="dark">
          x
        </Theme>,
      ),
    ).toBe('<div data-theme="terminal" data-color-scheme="dark" style="display:contents">x</div>');
  });
});
