# React

<!--
Usage snippets for the docs site, one section per component: `## <slug>` for the component's
Usage section, `## <slug>/<example>` to replace the HTML under one of its examples. The docs
build reads every packages/*/src/docs.md; the H1 names the framework in the picker.
-->

## button

```tsx
import { Button } from "@snootui/react";

<Button>Save</Button>
<Button variant="danger" compact>Delete</Button>
<Button variant="positive" size="large">Approve</Button>
<Button variant="icon" aria-label="Close">✕</Button>
```

## button-group

```tsx
import { Button, ButtonGroup } from "@snootui/react";

<ButtonGroup label="Period">
  <Button variant="secondary" compact>
    Day
  </Button>
  <Button variant="secondary" compact>
    Week
  </Button>
</ButtonGroup>;
```

## toggle

```tsx
import { Toggle, ToggleGroup } from "@snootui/react";

<Toggle checked={cents} onChange={(e) => setCents(e.currentTarget.checked)}>Show cents</Toggle>
<ToggleGroup
  label="Categories"
  name="cat"
  value={selected}
  onChange={setSelected}
  options={[{ value: "food", label: "Food" }, { value: "travel", label: "Travel" }]}
/>
```

## field

```tsx
import { Field } from "@snootui/react";

<Field label="Email address" hint="We never share it.">
  <input type="email" required />
</Field>
<Field label="Promo code" optional>
  <input />
</Field>
```

## input-group

```tsx
import { InputGroup } from "@snootui/react";

<InputGroup
  prefix={<span aria-hidden="true">$</span>}
  suffix={<span>USD</span>}
  aria-label="Amount"
/>;
```

## select

```tsx
import { Field, Select } from "@snootui/react";

<Select aria-label="Sort by">
  <option>Newest first</option>
</Select>;
```

## checkbox-radio

```tsx
import { Checkbox, ChoiceGroup, Radio } from "@snootui/react";

<ChoiceGroup legend="Plan">
  <Radio name="plan" value="m" label="Monthly" defaultChecked />
  <Radio name="plan" value="y" label="Yearly" />
</ChoiceGroup>
<Checkbox label="Large purchases" defaultChecked />
```

## switch

```tsx
import { Switch } from "@snootui/react";

<label className="sn-choice">
  <Switch defaultChecked /> Notifications
</label>;
```

## segmented

```tsx
import { Segmented } from "@snootui/react";

<Segmented
  label="Range"
  name="range"
  defaultValue="m"
  options={[
    { value: "w", label: "Week" },
    { value: "m", label: "Month" },
  ]}
/>;
```

## slider

```tsx
import { Slider } from "@snootui/react";

<Slider min={0} max={50} defaultValue={20} aria-label="Savings rate" />;
```

## alert

```tsx
import { Alert } from "@snootui/react";

<Alert tone="info" title="Sync scheduled"><p>Your accounts refresh at 6am.</p></Alert>
<Alert tone="negative" urgent>Could not reach your bank.</Alert>
```

## toast

```tsx
import { toast } from "@snootui/react"; // re-exported from @snootui/core

<Button onClick={() => toast("Saved")}>Save</Button>;
```

## progress

```tsx
import { Progress } from "@snootui/react";

<Progress value={62} label="Budget used" tone="close" />;
```

## meter

```tsx
import { Meter } from "@snootui/react";

<Meter min={0} max={100} low={60} high={85} optimum={0} value={72} aria-label="Storage" />;
```

## spinner

```tsx
import { Spinner } from "@snootui/react";

<Spinner label="Loading transactions" size="l" />;
```

## skeleton

```tsx
import { Skeleton } from "@snootui/react";

<Skeleton height={20} />;
```

## badge

```tsx
import { Badge, BadgeHost, Button } from "@snootui/react";

<BadgeHost>
  <Button variant="icon" aria-label="Inbox">
    ✉
  </Button>
  <Badge>
    4<span className="sn-visually-hidden"> unread</span>
  </Badge>
</BadgeHost>;
```

## chip

```tsx
import { Chip } from "@snootui/react";

<Chip tone="ok">Paid</Chip>;
```

## avatar

```tsx
import { Avatar, AvatarGroup } from "@snootui/react";

<AvatarGroup>
  <Avatar name="Ada Lovelace" src="/ada.jpg" />
  <Avatar name="Grace Hopper" size="l" />
</AvatarGroup>;
```

## kbd-link

```tsx
import { Kbd, Link } from "@snootui/react";

<Kbd>⌘</Kbd> <Kbd>K</Kbd>
<Link href="/statement">statement</Link>
<Link href="https://example.com" target="_blank">docs</Link> {/* rel="noopener" added */}
```

## empty-state

```tsx
import { Button, EmptyState } from "@snootui/react";

<EmptyState icon="🧾" title="No transactions yet" action={<Button>Connect account</Button>}>
  Connect an account and your spending shows up here.
</EmptyState>;
```

## table

```tsx
import { Table } from "@snootui/react";

<Table sticky zebra wrapStyle={{ maxBlockSize: 240 }}>
  <caption>December</caption>
  <thead>…</thead>
  <tbody>…</tbody>
</Table>;
```

## accordion

```tsx
import { Accordion } from "@snootui/react";

<Accordion title="How often do balances update?" name="faq" open>
  Every morning.
</Accordion>

// Expand all: plain markup, wired by enhance() from @snootui/core.
<button className="sn-button" data-variant="ghost" data-sn="accordion-all"
  aria-controls="faq" aria-expanded={false}
  data-expand="Expand all" data-collapse="Collapse all">Expand all</button>
```

## tabs

```tsx
import { Tabs } from "@snootui/react";

<Tabs
  label="Account views"
  tabs={[
    { value: "overview", label: "Overview", panel: <Overview /> },
    { value: "tx", label: "Transactions", panel: <Transactions /> },
  ]}
/>;
```

## breadcrumb

```tsx
import { Breadcrumb } from "@snootui/react";

<Breadcrumb
  items={[
    { label: "Home", href: "/" },
    { label: "Budgets", href: "/budgets" },
    { label: "Groceries" },
  ]}
/>;
```

## pagination

```tsx
import { Pagination } from "@snootui/react";

<Pagination page={1} count={12} href={(p) => `?page=${p}`} />;
```

## dialog

```tsx
import { Dialog } from "@snootui/react";

<Dialog open={open} onClose={() => setOpen(false)} lightDismiss aria-labelledby="t">
  <h2 id="t">Delete this budget?</h2>
  <form method="dialog" className="sn-dialog-actions">
    …
  </form>
</Dialog>;
```

## alert-dialog

```tsx
import { Dialog } from "@snootui/react";

<Dialog alert open={open} onClose={close} aria-labelledby="t" aria-describedby="d">
  …
</Dialog>;
```

## sheet

```tsx
import { Dialog } from "@snootui/react";

<Dialog side="right" lightDismiss open={open} onClose={close} aria-labelledby="t">
  …
</Dialog>;
```

## menu

```tsx
import { Button, Menu, MenuCheckboxItem, MenuItem, MenuSeparator } from "@snootui/react";

<Button variant="secondary" popoverTarget="actions" aria-haspopup="menu">Actions ▾</Button>
<Menu id="actions" label="Actions">
  <MenuItem shortcut="R" onClick={rename}>Rename</MenuItem>
  <MenuCheckboxItem defaultChecked keepOpen>Pinned</MenuCheckboxItem>
  <MenuSeparator />
  <MenuItem tone="negative" onClick={remove}>Delete</MenuItem>
</Menu>
```

## context-menu

```tsx
import { ContextMenuArea, Menu, MenuGroup, MenuItem, MenuRadioItem } from "@snootui/react";

<ContextMenuArea menu="row-menu">Fresh Mart · $42.10</ContextMenuArea>
<Menu id="row-menu" label="Transaction">
  <MenuItem>Edit category</MenuItem>
  <MenuGroup label="Show as">
    <MenuRadioItem defaultChecked>Expense</MenuRadioItem>
    <MenuRadioItem>Transfer</MenuRadioItem>
  </MenuGroup>
</Menu>
```

## hover-card

```tsx
import { HoverCard, Link } from "@snootui/react";

<Link href="/people/ada" interestfor="ada-card">Ada Lovelace</Link>
<HoverCard id="ada-card">…</HoverCard>
```

## card

```tsx
import { Card } from "@snootui/react";

<Card hero as="article">
  …
</Card>;
```

## separator

```tsx
import { Separator } from "@snootui/react";

<Separator />
<Separator>or</Separator>
<Separator vertical />
```
