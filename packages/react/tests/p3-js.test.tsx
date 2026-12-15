// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Combobox, CommandGroup, CommandItem, CommandPalette } from "../src/combobox";
import { Split } from "../src/layout";
import { NavigationMenu, TreeView } from "../src/tree";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("batch 3 markup", () => {
  it("Combobox wires the input to a manual popover listbox", () => {
    const out = html(
      <Combobox
        id="cat"
        listLabel="Categories"
        options={["Travel", { value: "Bills", label: "Bills ($860)", keywords: "bank" }]}
      />,
    );
    expect(out).toContain(
      '<input class="sn-input" id="cat" role="combobox" aria-controls="cat-list" aria-expanded="false" aria-autocomplete="list" autoComplete="off"/>',
    );
    expect(out).toContain('id="cat-list" role="listbox" aria-label="Categories" popover="manual"');
    expect(out).toContain('<div role="option" aria-selected="false">Travel</div>');
    expect(out).toContain('data-value="Bills" data-keywords="bank">Bills ($860)</div>');
    expect(out).toContain('<p class="sn-listbox-empty">No matches</p>');
  });

  it("CommandPalette is a light-dismiss dialog with an always-open list", () => {
    const out = html(
      <CommandPalette id="pal">
        <CommandGroup id="pal-go" heading="Go to">
          <CommandItem href="/budgets" keywords="plan">
            Budgets
          </CommandItem>
          <CommandItem shortcut="N">New</CommandItem>
        </CommandGroup>
      </CommandPalette>,
    );
    expect(out).toContain(
      '<dialog class="sn-dialog sn-command" id="pal" data-hotkey="k" closedby="any"',
    );
    expect(out).toContain('aria-controls="pal-list" aria-expanded="true"');
    expect(out).toContain(
      '<a role="option" aria-selected="false" href="/budgets" data-keywords="plan">Budgets</a>',
    );
    expect(out).toContain('New<kbd class="sn-kbd">N</kbd></div>');
  });

  it("TreeView has one tab stop, on the selected item", () => {
    const out = html(
      <TreeView
        label="Folders"
        selected="b1"
        items={[
          { id: "a", label: "A" },
          {
            id: "b",
            label: "B",
            expanded: true,
            children: [{ id: "b1", label: "B1", href: "/b1" }],
          },
        ]}
      />,
    );
    expect(out.match(/tabindex="0"/g)).toHaveLength(1);
    expect(out).toContain('id="b1" aria-selected="true" tabindex="0"');
    expect(out).toContain('id="b" aria-expanded="true" aria-selected="false" tabindex="-1"');
    expect(out).toContain('<a class="sn-tree-label" href="/b1" tabindex="-1">B1</a>');
  });

  it("NavigationMenu renders links and popover panels", () => {
    const out = html(
      <NavigationMenu
        label="Main"
        items={[
          { id: "f", label: "Features", panel: <a href="/x">X</a>, columns: 1 },
          { label: "Pricing", href: "/pricing", current: true },
        ]}
      />,
    );
    expect(out).toContain('<button type="button" popoverTarget="f">Features</button>');
    expect(out).toContain(
      'class="sn-popover sn-navmenu-panel" id="f" popover="auto" style="--columns:1"',
    );
    expect(out).toContain('<a href="/pricing" aria-current="page">Pricing</a>');
  });

  it("Split renders a focusable window splitter", () => {
    expect(
      html(
        <Split label="Resize" initial={30} min={20} max={70}>
          <section>A</section>
          <section>B</section>
        </Split>,
      ),
    ).toBe(
      '<div class="sn-split" style="--split:30%"><section>A</section><div role="separator" aria-orientation="vertical" aria-label="Resize" tabindex="0" aria-valuenow="30" aria-valuemin="20" aria-valuemax="70"></div><section>B</section></div>',
    );
  });
});
