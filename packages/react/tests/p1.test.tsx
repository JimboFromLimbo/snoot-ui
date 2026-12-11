// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  EmptyState,
  Link,
  Pagination,
  Separator,
  Spinner,
  Table,
  pageWindow,
} from "../src/content";
import { Checkbox, ChoiceGroup, Meter, Radio, Select, Slider } from "../src/controls";
import { Field } from "../src/static";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("controls render native elements", () => {
  it("Field marks optional fields after the label", () => {
    expect(
      html(
        <Field label="Promo code" optional>
          <input />
        </Field>,
      ),
    ).toBe(
      '<label class="sn-field"><span>Promo code <span class="sn-field-optional">(optional)</span></span><input/></label>',
    );
    expect(
      html(
        <Field label="Name">
          <input required />
        </Field>,
      ),
    ).toBe('<label class="sn-field"><span>Name</span><input required=""/></label>');
  });

  it("Checkbox and Radio, bare or in a .sn-choice label", () => {
    expect(html(<Checkbox name="a" />)).toBe(
      '<input type="checkbox" class="sn-checkbox" name="a"/>',
    );
    expect(html(<Radio name="p" value="m" label="Monthly" />)).toBe(
      '<label class="sn-choice"><input type="radio" class="sn-radio" name="p" value="m"/>Monthly</label>',
    );
  });

  it("ChoiceGroup is a fieldset with a legend", () => {
    expect(html(<ChoiceGroup legend="Plan">x</ChoiceGroup>)).toBe(
      '<fieldset class="sn-choice-group"><legend>Plan</legend>x</fieldset>',
    );
  });

  it("Slider renders its starting fill from min, max and value", () => {
    const out = html(<Slider min={0} max={50} defaultValue={20} aria-label="Rate" />);
    expect(out).toContain('type="range"');
    expect(out).toContain("--value:40");
  });

  it("Select and Meter", () => {
    expect(html(<Select />)).toBe('<select class="sn-select"></select>');
    expect(html(<Meter value={0.5} />)).toBe('<meter class="sn-meter" value="0.5"></meter>');
  });
});

describe("content components", () => {
  it("Alert is a status by default and an alert when urgent", () => {
    expect(html(<Alert tone="ok">Paid</Alert>)).toBe(
      '<div class="sn-alert" role="status" data-tone="ok">Paid</div>',
    );
    const out = html(
      <Alert tone="negative" urgent title="Sync failed">
        <p>Try again.</p>
      </Alert>,
    );
    expect(out).toContain('role="alert"');
    expect(out).toContain('<p class="sn-alert-title">Sync failed</p><p>Try again.</p>');
  });

  it("Badge and Spinner", () => {
    expect(html(<Badge>3</Badge>)).toBe('<span class="sn-badge" data-numeric="true">3</span>');
    expect(html(<Spinner size="s" />)).toBe(
      '<span class="sn-spinner" role="status" aria-label="Loading" data-size="s"></span>',
    );
  });

  it("Avatar names itself and falls back to initials", () => {
    expect(html(<Avatar name="Ada Lovelace" />)).toBe(
      '<span class="sn-avatar" role="img" aria-label="Ada Lovelace">AL</span>',
    );
    expect(html(<Avatar name="Ada Lovelace" src="/a.png" />)).toContain('alt="AL"');
  });

  it("Separator is an hr unless vertical or labelled", () => {
    expect(html(<Separator />)).toBe('<hr class="sn-separator"/>');
    expect(html(<Separator vertical />)).toBe(
      '<div class="sn-separator" role="separator" aria-orientation="vertical"></div>',
    );
    expect(html(<Separator>or</Separator>)).toBe(
      '<div class="sn-separator" role="separator">or</div>',
    );
  });

  it("Link adds noopener to new-tab links", () => {
    expect(html(<Link href="/x" target="_blank" />)).toBe(
      '<a class="sn-link" target="_blank" rel="noopener" href="/x"></a>',
    );
  });

  it("EmptyState", () => {
    expect(html(<EmptyState title="Nothing yet">Add one.</EmptyState>)).toBe(
      '<div class="sn-empty"><h3 class="sn-empty-title">Nothing yet</h3><p>Add one.</p></div>',
    );
  });

  it("Breadcrumb marks the last item as the current page", () => {
    const out = html(<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Budgets" }]} />);
    expect(out).toContain(
      '<li><a href="/">Home</a></li><li><a aria-current="page">Budgets</a></li>',
    );
  });

  it("pageWindow keeps the ends and neighbours, gaps elsewhere", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(5, 9)).toEqual([1, null, 4, 5, 6, null, 9]);
    expect(pageWindow(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it("Pagination links pages and disables the edges", () => {
    const out = html(<Pagination page={1} count={3} href={(p) => `?p=${p}`} />);
    expect(out).toContain('<span aria-disabled="true" aria-hidden="true">‹</span>');
    expect(out).toContain('<a href="?p=1" aria-current="page">1</a>');
    expect(out).toContain('<a href="?p=2" aria-label="Next page">›</a>');
  });

  it("Table and Accordion", () => {
    expect(html(<Table sticky compact />)).toBe(
      '<div class="sn-table-wrap"><table class="sn-table" data-sticky="" data-density="compact"></table></div>',
    );
    expect(
      html(
        <Accordion name="faq" title="Q">
          A
        </Accordion>,
      ),
    ).toBe('<details class="sn-accordion" name="faq"><summary>Q</summary><div>A</div></details>');
  });
});
