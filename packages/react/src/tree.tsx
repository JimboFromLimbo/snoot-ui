/**
 * Tree view and navigation menu. Server components; enhance() adds the keyboard.
 */
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx.js";

export type TreeNode = {
  id: string;
  label: ReactNode;
  /** Makes the label a link, followed on Enter or click. */
  href?: string;
  children?: TreeNode[];
  /** Initial state of a branch. Default false. */
  expanded?: boolean;
};

type TreeViewProps = Omit<HTMLAttributes<HTMLUListElement>, "children"> & {
  label: string;
  items: TreeNode[];
  /** id of the selected item. */
  selected?: string;
};

/** A WAI-ARIA tree. The selected item (or the first) is the one tab stop. */
export function TreeView({ label, items, selected, className, ...rest }: TreeViewProps) {
  const has = (nodes: TreeNode[]): boolean =>
    nodes.some((n) => n.id === selected || (n.children ? has(n.children) : false));
  const tabStop = selected !== undefined && has(items) ? selected : items[0]?.id;
  return (
    <ul className={cx("sn-tree", className)} role="tree" aria-label={label} {...rest}>
      {items.map((n) => (
        <TreeStop key={n.id} node={n} selected={selected} tabStop={tabStop} />
      ))}
    </ul>
  );
}

/** Renders a branch, giving tabindex 0 to the one tab stop wherever it is. */
function TreeStop({
  node,
  selected,
  tabStop,
}: {
  node: TreeNode;
  selected?: string;
  tabStop?: string;
}) {
  const kids = node.children;
  return (
    <li
      role="treeitem"
      id={node.id}
      aria-expanded={kids ? (node.expanded ?? false) : undefined}
      aria-selected={node.id === selected}
      tabIndex={node.id === tabStop ? 0 : -1}
    >
      {node.href === undefined ? (
        <span className="sn-tree-label">{node.label}</span>
      ) : (
        <a className="sn-tree-label" href={node.href} tabIndex={-1}>
          {node.label}
        </a>
      )}
      {kids ? (
        <ul role="group">
          {kids.map((k) => (
            <TreeStop key={k.id} node={k} selected={selected} tabStop={tabStop} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export type NavItem =
  | { label: ReactNode; href: string; current?: boolean }
  | { label: ReactNode; id: string; panel: ReactNode; columns?: number };

type NavigationMenuProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  label: string;
  items: NavItem[];
};

/** Site navigation: links, and buttons opening popover panels of links. */
export function NavigationMenu({ label, items, className, ...rest }: NavigationMenuProps) {
  return (
    <nav className={cx("sn-navmenu", className)} aria-label={label} {...rest}>
      <ul>
        {items.map((item, i) =>
          "href" in item ? (
            // oxlint-disable-next-line react/no-array-index-key
            <li key={i}>
              <a href={item.href} aria-current={item.current ? "page" : undefined}>
                {item.label}
              </a>
            </li>
          ) : (
            <li key={item.id}>
              <button type="button" popoverTarget={item.id}>
                {item.label}
              </button>
              <div
                className="sn-popover sn-navmenu-panel"
                id={item.id}
                popover="auto"
                style={item.columns ? ({ "--columns": item.columns } as CSSProperties) : undefined}
              >
                {item.panel}
              </div>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
