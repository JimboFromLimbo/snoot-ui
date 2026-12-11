// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ButtonGroup,
  ContextMenuArea,
  HoverCard,
  InputGroup,
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuRadioItem,
  MenuSeparator,
  Toggle,
  ToggleGroup,
} from "../src/overlays";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("menus", () => {
  it("Menu is a popover with role=menu", () => {
    expect(html(<Menu id="m" label="Actions" />)).toBe(
      '<div id="m" class="sn-popover sn-menu" popover="auto" role="menu" aria-label="Actions"></div>',
    );
  });

  it("MenuItem renders a tone, shortcut and keep-open flag", () => {
    expect(
      html(
        <MenuItem tone="negative" shortcut="⌫" keepOpen>
          Delete
        </MenuItem>,
      ),
    ).toBe(
      '<button type="button" role="menuitem" data-tone="negative" data-keep-open="">Delete<kbd class="sn-kbd">⌫</kbd></button>',
    );
  });

  it("checkable items start from defaultChecked", () => {
    expect(html(<MenuCheckboxItem defaultChecked>Pin</MenuCheckboxItem>)).toContain(
      'role="menuitemcheckbox" aria-checked="true"',
    );
    expect(html(<MenuRadioItem>Grid</MenuRadioItem>)).toContain(
      'role="menuitemradio" aria-checked="false"',
    );
    expect(html(<MenuSeparator />)).toBe("<hr/>");
  });

  it("ContextMenuArea and HoverCard", () => {
    expect(html(<ContextMenuArea menu="m">Row</ContextMenuArea>)).toBe(
      '<div data-sn-contextmenu="m" tabindex="0">Row</div>',
    );
    expect(html(<HoverCard id="c">Ada</HoverCard>)).toBe(
      '<div id="c" class="sn-popover sn-hovercard" popover="auto">Ada</div>',
    );
  });
});

describe("groups and toggles", () => {
  it("ButtonGroup is a labelled group", () => {
    expect(html(<ButtonGroup label="Range" vertical />)).toBe(
      '<div class="sn-button-group" role="group" aria-label="Range" data-orientation="vertical"></div>',
    );
  });

  it("InputGroup puts adornments around the input", () => {
    expect(html(<InputGroup prefix={<span>$</span>} aria-label="Amount" />)).toBe(
      '<div class="sn-input-group"><span>$</span><input aria-label="Amount"/></div>',
    );
  });

  it("Toggle is a checkbox in a label", () => {
    expect(html(<Toggle defaultChecked>Bold</Toggle>)).toBe(
      '<label class="sn-toggle"><input type="checkbox" checked=""/>Bold</label>',
    );
  });

  it("ToggleGroup is the segmented look with checkboxes", () => {
    const out = html(
      <ToggleGroup
        label="Categories"
        name="c"
        defaultValue={["food"]}
        options={[
          { value: "food", label: "Food" },
          { value: "travel", label: "Travel" },
        ]}
      />,
    );
    expect(out).toContain('<fieldset class="sn-segmented"><legend>Categories</legend>');
    expect(out).toMatch(/type="checkbox" name="c" checked="" value="food"/);
    expect(out).not.toMatch(/checked="" value="travel"/);
  });
});

describe("Dialog variants", () => {
  it("alert and side set role, closedby and data-side", async () => {
    const { Dialog } = await import("../src/dialog");
    const close = () => {};
    expect(
      html(
        <Dialog open={false} onClose={close} alert lightDismiss>
          x
        </Dialog>,
      ),
    ).toBe('<dialog class="sn-dialog" role="alertdialog" closedby="closerequest">x</dialog>');
    expect(
      html(
        <Dialog open={false} onClose={close} side="right" lightDismiss>
          x
        </Dialog>,
      ),
    ).toBe(
      '<dialog class="sn-dialog" data-side="right" closedby="any" data-light-dismiss="">x</dialog>',
    );
  });
});
