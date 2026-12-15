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

## button/variants

```tsx
import { Button } from "@snootui/react";

<div className="sn-cluster">
  <Button>Primary</Button>
  <Button variant="secondary">Secondary</Button>
  <Button variant="outline">Outline</Button>
  <Button variant="accent">Accent</Button>
  <Button variant="positive">Approve</Button>
  <Button variant="danger">Delete</Button>
  <Button variant="ghost">Skip</Button>
  <Button variant="icon" aria-label="Close">✕</Button>
</div>
```

## button/sizes-states

```tsx
import { Button } from "@snootui/react";

<div className="sn-cluster">
  <Button size="large">Large</Button>
  <Button compact>Compact</Button>
  <Button variant="secondary" compact>Compact</Button>
  <Button disabled>Disabled</Button>
  <a className="sn-button" data-variant="secondary" href="/budgets">A link styled as a button</a>
</div>
```

## button-group

```tsx
import { Button, ButtonGroup } from "@snootui/react";

<ButtonGroup label="Period">
  <Button variant="secondary" compact>Day</Button>
  <Button variant="secondary" compact>Week</Button>
</ButtonGroup>
```

## button-group/horizontal

```tsx
import { Button, ButtonGroup } from "@snootui/react";

<ButtonGroup label="Period">
  <Button variant="secondary" compact>Day</Button>
  <Button variant="secondary" compact>Week</Button>
  <Button variant="secondary" compact>Month</Button>
</ButtonGroup>
```

## button-group/vertical

```tsx
import { Button, ButtonGroup } from "@snootui/react";

<ButtonGroup label="Sort" vertical>
  <Button variant="secondary" compact>Newest</Button>
  <Button variant="secondary" compact>Oldest</Button>
  <Button variant="secondary" compact>Largest</Button>
</ButtonGroup>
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

## toggle/pressed

```tsx
import { Toggle } from "@snootui/react";

const [bold, setBold] = useState(true);
const [cents, setCents] = useState(false);

<div className="sn-cluster" role="toolbar" aria-label="Formatting">
  <button className="sn-toggle" aria-pressed={bold} aria-label="Bold" onClick={() => setBold(!bold)}>
    <b>B</b>
  </button>
  <Toggle checked={cents} onChange={(e) => setCents(e.currentTarget.checked)}>Show cents</Toggle>
</div>
```

## toggle/group

```tsx
import { ToggleGroup } from "@snootui/react";

<ToggleGroup
  label="Categories"
  name="category"
  defaultValue={["food", "bills"]}
  options={[
    { value: "food", label: "Food" },
    { value: "travel", label: "Travel" },
    { value: "bills", label: "Bills" },
  ]}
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

## field/text

```tsx
import { Field } from "@snootui/react";

<div className="sn-stack" style={{ maxWidth: 360 }}>
  <p className="sn-field-hint">* Required fields</p>
  <Field label="Email address" hint={<span id="email-hint">We never share it.</span>}>
    <input type="email" required placeholder="e.g. you@example.com" aria-describedby="email-hint" />
  </Field>
  <Field label="Notes">
    <textarea rows={3} />
  </Field>
</div>
```

## field/optional

```tsx
import { Field } from "@snootui/react";

<div className="sn-stack" style={{ maxWidth: 360, "--sn-field-required-mark": "''" }}>
  <Field label="Full name">
    <input autoComplete="name" required />
  </Field>
  <Field label="Promo code" optional>
    <input autoComplete="off" />
  </Field>
</div>
```

## field/disabled

```tsx
import { Field } from "@snootui/react";

<Field label="Team name" hint={<span id="team-hint">Only owners can rename the team.</span>}>
  <input defaultValue="Blot" disabled aria-describedby="team-hint" />
</Field>
```

## field/invalid

```tsx
import { Field } from "@snootui/react";

<Field label="Amount" hint={<span id="amount-hint">Use a dot for decimals, for example 12.50.</span>}>
  <input inputMode="decimal" defaultValue="12,50" aria-invalid aria-describedby="amount-hint" />
</Field>
```

## input-group

```tsx
import { InputGroup } from "@snootui/react";

<InputGroup prefix={<span aria-hidden="true">$</span>} suffix={<span>USD</span>} aria-label="Amount" />
```

## input-group/adornments

```tsx
import { Button, InputGroup } from "@snootui/react";

<div className="sn-stack" style={{ maxWidth: 360 }}>
  <InputGroup
    prefix={<span aria-hidden="true">$</span>}
    suffix={<span>USD</span>}
    inputMode="decimal"
    placeholder="0.00"
    aria-label="Amount"
  />
  <InputGroup
    type="search"
    placeholder="Search transactions"
    aria-label="Search"
    suffix={<Button variant="secondary" compact>Go</Button>}
  />
</div>
```

## select

```tsx
import { Field, Select } from "@snootui/react";

<Select aria-label="Sort by"><option>Newest first</option></Select>
```

## select/basic

```tsx
import { Field, Select } from "@snootui/react";

<div className="sn-stack" style={{ maxWidth: 360 }}>
  <Field label="Account">
    <select>
      <option>Everyday</option>
      <option>Savings</option>
      <option>Credit card</option>
    </select>
  </Field>
  <Select aria-label="Sort by">
    <option>Newest first</option>
    <option>Largest first</option>
  </Select>
</div>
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

## checkbox-radio/checkboxes

```tsx
import { Checkbox, ChoiceGroup } from "@snootui/react";

<ChoiceGroup legend="Notify me about">
  <Checkbox label="Large purchases" defaultChecked />
  <Checkbox label="Some categories" ref={(el) => { if (el) el.indeterminate = true; }} />
  <Checkbox label="Weekly digest" disabled />
</ChoiceGroup>
```

## checkbox-radio/radios

```tsx
import { ChoiceGroup, Radio } from "@snootui/react";

<ChoiceGroup legend="Plan">
  <Radio name="plan" value="monthly" label="Monthly" defaultChecked />
  <Radio name="plan" value="yearly" label="Yearly" />
</ChoiceGroup>
```

## switch

```tsx
import { Switch } from "@snootui/react";

<label className="sn-choice"><Switch defaultChecked /> Notifications</label>
```

## switch/basic

```tsx
import { Switch } from "@snootui/react";

<div className="sn-stack">
  <label className="sn-choice"><Switch defaultChecked /> Notifications</label>
  <label className="sn-choice"><Switch disabled /> Beta features</label>
</div>
```

## segmented

```tsx
import { Segmented } from "@snootui/react";

<Segmented
  label="Range"
  name="range"
  defaultValue="m"
  options={[{ value: "w", label: "Week" }, { value: "m", label: "Month" }]}
/>
```

## segmented/basic

```tsx
import { Segmented } from "@snootui/react";

<Segmented
  label="Range"
  name="range"
  defaultValue="m"
  options={[
    { value: "w", label: "Week" },
    { value: "m", label: "Month" },
    { value: "y", label: "Year" },
  ]}
/>
```

## slider

```tsx
import { Slider } from "@snootui/react";

<Slider min={0} max={50} defaultValue={20} aria-label="Savings rate" />
```

## slider/basic

```tsx
import { Field, Slider } from "@snootui/react";

<Field label="Savings rate">
  <Slider min={0} max={50} defaultValue={20} />
</Field>
```

## alert

```tsx
import { Alert } from "@snootui/react";

<Alert tone="info" title="Sync scheduled"><p>Your accounts refresh at 6am.</p></Alert>
<Alert tone="negative" urgent>Could not reach your bank.</Alert>
```

## alert/tones

```tsx
import { Alert } from "@snootui/react";

<div className="sn-stack">
  <Alert tone="info" icon={<InfoIcon />} title="Sync scheduled">
    <p>Your accounts refresh every morning at 6am.</p>
  </Alert>
  <Alert tone="ok">All bills are paid this month.</Alert>
  <Alert tone="review">3 transactions need a category.</Alert>
  <Alert tone="negative" urgent>Could not reach your bank. We will try again in 10 minutes.</Alert>
</div>
```

## toast

```tsx
import { toast } from "@snootui/react"; // re-exported from @snootui/core

<Button onClick={() => toast("Saved")}>Save</Button>
```

## toast/basic

```tsx
import { Button, toast } from "@snootui/react";

<div className="sn-cluster">
  <Button onClick={() => toast("Saved")}>Save</Button>
  <Button variant="secondary" onClick={() => toast("Task deleted", { action: { label: "Undo", onClick: restore } })}>
    Delete
  </Button>
  <Button variant="danger" onClick={() => toast("Could not sync. Try again.", { tone: "error" })}>
    Sync
  </Button>
</div>
```

## progress

```tsx
import { Progress } from "@snootui/react";

<Progress value={62} label="Budget used" tone="close" />
```

## progress/tones

```tsx
import { Progress } from "@snootui/react";

<div className="sn-stack">
  <Progress label="Groceries" value={40} />
  <Progress label="Eating out" value={86} tone="close" />
  <Progress label="Travel" value={100} tone="over" big />
</div>
```

## progress/live

```tsx
import { Progress } from "@snootui/react";

const [spent, setSpent] = useState(62);

<Progress label="Budget used" value={spent} tone={spent > 100 ? "over" : spent > 80 ? "close" : undefined} />
<input type="range" min={0} max={120} value={spent} onChange={(e) => setSpent(e.currentTarget.valueAsNumber)} />
```

## meter

```tsx
import { Meter } from "@snootui/react";

<Meter min={0} max={100} low={60} high={85} optimum={0} value={72} aria-label="Storage" />
```

## meter/regions

```tsx
import { Meter } from "@snootui/react";

<div className="sn-stack" style={{ maxWidth: 360 }}>
  {[42, 72, 94].map((v) => (
    <Meter key={v} min={0} max={100} low={60} high={85} optimum={0} value={v} aria-label={`Storage, ${v}%`} />
  ))}
</div>
```

## spinner

```tsx
import { Spinner } from "@snootui/react";

<Spinner label="Loading transactions" size="l" />
```

## spinner/sizes

```tsx
import { Spinner } from "@snootui/react";

<div className="sn-cluster">
  <Spinner size="s" />
  <Spinner />
  <Spinner size="l" />
</div>
```

## skeleton

```tsx
import { Skeleton } from "@snootui/react";

<Skeleton height={20} />
```

## skeleton/lines

```tsx
import { Skeleton } from "@snootui/react";

<div className="sn-stack" style={{ "--gap": "8px" }}>
  <Skeleton height={20} />
  <div style={{ width: "70%" }}><Skeleton height={20} /></div>
  <div style={{ width: "40%" }}><Skeleton height={20} /></div>
</div>
```

## badge

```tsx
import { Badge, BadgeHost, Button } from "@snootui/react";

<BadgeHost>
  <Button variant="icon" aria-label="Inbox">✉</Button>
  <Badge>4<span className="sn-visually-hidden"> unread</span></Badge>
</BadgeHost>
```

## badge/pinned

```tsx
import { Badge, BadgeHost, Button } from "@snootui/react";

<div className="sn-cluster" style={{ "--gap": "20px" }}>
  <BadgeHost>
    <Button variant="icon" aria-label="Inbox">✉</Button>
    <Badge>4<span className="sn-visually-hidden"> unread</span></Badge>
  </BadgeHost>
  <BadgeHost>
    <Button variant="icon" aria-label="Alerts, new activity">🔔</Button>
    <Badge />
  </BadgeHost>
  <Badge>128</Badge>
  <Badge tone="neutral">12</Badge>
</div>
```

## chip

```tsx
import { Chip } from "@snootui/react";

<Chip tone="ok">Paid</Chip>
```

## chip/tones

```tsx
import { Chip } from "@snootui/react";

<div className="sn-cluster">
  <Chip>Draft</Chip>
  <Chip tone="review">Needs review</Chip>
  <Chip tone="ok">Paid</Chip>
  <Chip tone="negative">Overdue</Chip>
  <Chip tone="info">Synced</Chip>
</div>
```

## avatar

```tsx
import { Avatar, AvatarGroup } from "@snootui/react";

<AvatarGroup>
  <Avatar name="Ada Lovelace" src="/ada.jpg" />
  <Avatar name="Grace Hopper" size="l" />
</AvatarGroup>
```

## avatar/sizes

```tsx
import { Avatar } from "@snootui/react";

<div className="sn-cluster">
  <Avatar name="Ada Lovelace" size="s" />
  <Avatar name="Grace Hopper" />
  <Avatar name="Alan Turing" size="l" />
</div>
```

## avatar/group

```tsx
import { Avatar, AvatarGroup } from "@snootui/react";

<AvatarGroup>
  <Avatar name="Ada Lovelace" />
  <Avatar name="Broken image falls back" initials="BI" src="/missing.png" />
  <Avatar name="Katherine Johnson" />
  <Avatar name="4 more" initials="+4" />
</AvatarGroup>
```

## kbd-link

```tsx
import { Kbd, Link } from "@snootui/react";

<Kbd>⌘</Kbd> <Kbd>K</Kbd>
<Link href="/statement">statement</Link>
<Link href="https://example.com" target="_blank">docs</Link> {/* rel="noopener" added */}
```

## kbd-link/inline

```tsx
import { Kbd, Link } from "@snootui/react";

<p>
  Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search. Read the <Link href="/statement">statement</Link>, the{" "}
  <Link href="/statement" quiet>quiet link</Link> or the{" "}
  <Link href="https://example.com" target="_blank">docs</Link>.
</p>
```

## empty-state

```tsx
import { Button, EmptyState } from "@snootui/react";

<EmptyState icon="🧾" title="No transactions yet" action={<Button>Connect account</Button>}>
  Connect an account and your spending shows up here.
</EmptyState>
```

## empty-state/basic

```tsx
import { Button, EmptyState } from "@snootui/react";

<EmptyState icon="🧾" title="No transactions yet" action={<Button>Connect account</Button>}>
  Connect an account and your spending shows up here within a few minutes.
</EmptyState>
```

## table

```tsx
import { Table } from "@snootui/react";

<Table sticky zebra wrapStyle={{ maxBlockSize: 240 }}>
  <caption>December</caption>
  <thead>…</thead>
  <tbody>…</tbody>
</Table>
```

## table/sticky

```tsx
import { Table } from "@snootui/react";

<Table sticky zebra wrapStyle={{ maxBlockSize: 240 }}>
  <caption>Sticky header, zebra rows, end-aligned numbers.</caption>
  <thead>
    <tr>
      <th scope="col">Date</th>
      <th scope="col">Merchant</th>
      <th scope="col">Category</th>
      <th scope="col" data-numeric aria-sort="descending">Amount</th>
    </tr>
  </thead>
  <tbody>
    {rows.map((r) => (
      <tr key={r.id}>
        <td>{r.date}</td>
        <td>{r.merchant}</td>
        <td>{r.category}</td>
        <td data-numeric>{r.amount}</td>
      </tr>
    ))}
  </tbody>
</Table>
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

## accordion/exclusive

```tsx
import { Accordion } from "@snootui/react";

<div>
  <Accordion name="faq" title="How often do balances update?" open>
    Every morning, and whenever you pull to refresh.
  </Accordion>
  <Accordion name="faq" title="Can I split a transaction?">
    Yes. Open it and choose Split to divide it across categories.
  </Accordion>
  <Accordion name="faq" title="Is my data shared?">
    Never. It stays in your account.
  </Accordion>
</div>
```

## accordion/expand-all

```tsx
import { Accordion, Button } from "@snootui/react";

// The button is wired by enhance() from @snootui/core.
<div className="sn-stack">
  <Button variant="ghost" data-sn="accordion-all" aria-controls="faq-all" aria-expanded={false}
    data-expand="Expand all" data-collapse="Collapse all" style={{ alignSelf: "start" }}>
    Expand all
  </Button>
  <div id="faq-all">
    <Accordion title="Which banks are supported?">Most UK and EU banks through Open Banking.</Accordion>
    <Accordion title="Can I export my data?">Yes, as CSV from Settings.</Accordion>
    <Accordion title="How do I close my account?">
      From Settings, then Account. Your data is deleted within 30 days.
    </Accordion>
  </div>
</div>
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
/>
```

## tabs/basic

```tsx
import { Tabs } from "@snootui/react";

<Tabs
  label="Account views"
  tabs={[
    { value: "overview", label: "Overview", panel: "Arrow keys move between tabs. Home and End jump to the ends." },
    { value: "transactions", label: "Transactions", panel: "Your transactions." },
    { value: "settings", label: "Settings", panel: "Settings panel." },
  ]}
/>
```

## breadcrumb

```tsx
import { Breadcrumb } from "@snootui/react";

<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Budgets", href: "/budgets" }, { label: "Groceries" }]} />
```

## breadcrumb/basic

```tsx
import { Breadcrumb } from "@snootui/react";

<Breadcrumb
  items={[
    { label: "Home", href: "/" },
    { label: "Budgets", href: "/budgets" },
    { label: "Groceries" },
  ]}
/>
```

## pagination

```tsx
import { Pagination } from "@snootui/react";

<Pagination page={1} count={12} href={(p) => `?page=${p}`} />
```

## pagination/basic

```tsx
import { Pagination } from "@snootui/react";

<Pagination page={1} count={12} href={(p) => `?page=${p}`} />
```

## dialog

```tsx
import { Dialog } from "@snootui/react";

<Dialog open={open} onClose={() => setOpen(false)} lightDismiss aria-labelledby="t">
  <h2 id="t">Delete this budget?</h2>
  <form method="dialog" className="sn-dialog-actions">…</form>
</Dialog>
```

## dialog/basic

```tsx
import { Button, Dialog } from "@snootui/react";

const [open, setOpen] = useState(false);

<Button variant="secondary" onClick={() => setOpen(true)}>Open dialog</Button>
<Dialog open={open} onClose={() => setOpen(false)} lightDismiss aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete this budget?</h2>
  <p>Its history stays in your transactions.</p>
  <form method="dialog" className="sn-dialog-actions">
    <Button type="submit" variant="secondary" value="cancel">Cancel</Button>
    <Button type="submit" variant="danger" value="delete">Delete</Button>
  </form>
</Dialog>
```

## alert-dialog

```tsx
import { Dialog } from "@snootui/react";

<Dialog alert open={open} onClose={close} aria-labelledby="t" aria-describedby="d">…</Dialog>
```

## alert-dialog/basic

```tsx
import { Button, Dialog } from "@snootui/react";

const [open, setOpen] = useState(false);

<Button variant="danger" onClick={() => setOpen(true)}>Close account…</Button>
<Dialog alert open={open} onClose={() => setOpen(false)} aria-labelledby="alert-title" aria-describedby="alert-desc">
  <h2 id="alert-title">Close your account?</h2>
  <p id="alert-desc">Your budgets and history are deleted. Esc cancels; clicking outside does nothing.</p>
  <form method="dialog" className="sn-dialog-actions">
    <Button type="submit" variant="secondary" value="cancel" autoFocus>Keep account</Button>
    <Button type="submit" variant="danger" value="close">Close account</Button>
  </form>
</Dialog>
```

## sheet

```tsx
import { Dialog } from "@snootui/react";

<Dialog side="right" lightDismiss open={open} onClose={close} aria-labelledby="t">…</Dialog>
```

## sheet/sides

```tsx
import { Button, Checkbox, ChoiceGroup, Dialog } from "@snootui/react";

const [sheet, setSheet] = useState<"right" | "left" | "bottom" | null>(null);
const close = () => setSheet(null);

<div className="sn-cluster">
  <Button variant="secondary" onClick={() => setSheet("right")}>Filters (right sheet)</Button>
  <Button variant="secondary" onClick={() => setSheet("left")}>Menu (left sheet)</Button>
  <Button variant="secondary" onClick={() => setSheet("bottom")}>Details (bottom sheet)</Button>
</div>
<Dialog side="right" lightDismiss open={sheet === "right"} onClose={close} aria-labelledby="filters-title">
  <div className="sn-stack">
    <h2 id="filters-title">Filters</h2>
    <ChoiceGroup legend="Accounts">
      <Checkbox label="Everyday" defaultChecked />
      <Checkbox label="Savings" />
    </ChoiceGroup>
    <form method="dialog" className="sn-dialog-actions">
      <Button type="submit" value="apply">Apply</Button>
    </form>
  </div>
</Dialog>
<Dialog side="left" lightDismiss open={sheet === "left"} onClose={close}>…</Dialog>
<Dialog side="bottom" lightDismiss open={sheet === "bottom"} onClose={close}>…</Dialog>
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

## menu/actions

```tsx
import { Button, Menu, MenuCheckboxItem, MenuItem, MenuLabel, MenuSeparator } from "@snootui/react";

<Button variant="secondary" popoverTarget="actions-menu" aria-haspopup="menu" style={{ anchorName: "--actions" }}>
  Actions ▾
</Button>
<Menu id="actions-menu" label="Actions" style={{ positionAnchor: "--actions" }}>
  <MenuItem shortcut="R" onClick={rename}>Rename</MenuItem>
  <MenuItem shortcut="D" onClick={duplicate}>Duplicate</MenuItem>
  <MenuItem disabled>Move to…</MenuItem>
  <MenuCheckboxItem defaultChecked keepOpen>Pinned</MenuCheckboxItem>
  <MenuSeparator />
  <MenuLabel>Danger zone</MenuLabel>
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

## context-menu/row

```tsx
import { ContextMenuArea, Menu, MenuGroup, MenuItem, MenuRadioItem, MenuSeparator } from "@snootui/react";

<ContextMenuArea menu="row-menu" className="sn-card">
  Right-click (or press the menu key on) this transaction
</ContextMenuArea>
<Menu id="row-menu" label="Transaction">
  <MenuItem>Edit category</MenuItem>
  <MenuItem>Split</MenuItem>
  <MenuGroup label="Show as">
    <MenuSeparator />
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

## hover-card/person

```tsx
import { Avatar, HoverCard, Link } from "@snootui/react";

<p>
  Paid by <Link href="/people/ada" interestfor="ada-card" style={{ anchorName: "--ada" }}>Ada Lovelace</Link>
  (hover or focus for a card).
</p>
<HoverCard id="ada-card" style={{ positionAnchor: "--ada" }}>
  <div className="sn-cluster">
    <Avatar name="Ada Lovelace" />
    <div>
      <strong>Ada Lovelace</strong>
      <p style={{ margin: 0, font: "var(--sn-text-caption)" }}>Shared budget · since 2024</p>
    </div>
  </div>
</HoverCard>
```

## card

```tsx
import { Card } from "@snootui/react";

<Card hero as="article">…</Card>
```

## card/basic

```tsx
import { Card } from "@snootui/react";

<div className="sn-grid" style={{ "--min": "220px" }}>
  <Card>
    <p className="sn-eyebrow">December</p>
    <h3 className="sn-card-title">Spent $1,284</h3>
    <p>$216 left in your budget.</p>
  </Card>
  <Card hero>
    <p className="sn-eyebrow">Goal</p>
    <h3 className="sn-card-title">Holiday fund</h3>
    <p>72% saved.</p>
  </Card>
</div>
```

## separator

```tsx
import { Separator } from "@snootui/react";

<Separator />
<Separator>or</Separator>
<Separator vertical />
```

## separator/kinds

```tsx
import { Separator } from "@snootui/react";

<div className="sn-stack">
  <Separator />
  <Separator>or</Separator>
  <div className="sn-cluster" style={{ alignItems: "stretch" }}>
    <span>Day</span>
    <Separator vertical />
    <span>Week</span>
    <Separator vertical />
    <span>Month</span>
  </div>
</div>
```

## popover/basic

```tsx
import { Button } from "@snootui/react";

<Button variant="secondary" popoverTarget="pop" style={{ anchorName: "--pop" }}>Popover</Button>
<div className="sn-popover" id="pop" popover="auto" style={{ positionAnchor: "--pop" }}>
  Native popover: light dismiss and top layer, zero JS.
</div>
```

## popover/tooltip

```tsx
import { Button } from "@snootui/react";

<Button variant="icon" aria-label="Export" aria-describedby="export-tip" interestfor="export-tip"
  style={{ anchorName: "--export" }}>⤓</Button>
<div className="sn-popover sn-tooltip" id="export-tip" popover="hint" role="tooltip"
  style={{ positionAnchor: "--export" }}>Export as CSV</div>
```

## stack-cluster-grid/primitives

```tsx
import { Card, Chip } from "@snootui/react";

// Layout primitives are classes: no component needed.
<div className="sn-stack">
  <div className="sn-cluster">
    <Chip>cluster</Chip><Chip>wraps</Chip><Chip>items</Chip>
  </div>
  <div className="sn-grid" style={{ "--min": "120px", "--gap": "12px" }}>
    <Card as="div" style={{ "--sn-card-pad": "12px" }}>grid</Card>
    <Card as="div" style={{ "--sn-card-pad": "12px" }}>auto</Card>
    <Card as="div" style={{ "--sn-card-pad": "12px" }}>fill</Card>
  </div>
</div>
```

## stack-cluster-grid/defer

```tsx
import { Card } from "@snootui/react";

<Card className="sn-defer" style={{ "--sn-defer-size": "200px" }}>A long, below-the-fold section.</Card>
```

## date-input

```tsx
import { Field } from "@snootui/react";

<Field label="Payment date">
  <input type="date" min="2026-12-01" max="2027-03-31" />
</Field>
```

## date-input/basic

```tsx
import { Field } from "@snootui/react";

<div className="sn-grid" style={{ "--min": "180px" }}>
  <Field label="Payment date">
    <input type="date" defaultValue="2026-12-24" min="2026-12-01" max="2027-03-31" />
  </Field>
  <Field label="Reminder">
    <input type="time" defaultValue="09:30" />
  </Field>
  <Field label="Statement month">
    <input type="month" defaultValue="2026-12" />
  </Field>
</div>
```

## otp

```tsx
import { Field, OtpInput } from "@snootui/react";

<Field label="Verification code">
  <OtpInput length={6} />
</Field>
```

## otp/basic

```tsx
import { Field, OtpInput } from "@snootui/react";

<Field label="Verification code" hint="We sent it to your phone ending 42.">
  <OtpInput defaultValue="4207" />
</Field>
```

## otp/short

```tsx
import { Field, OtpInput } from "@snootui/react";

<Field label="Card PIN">
  <OtpInput length={4} type="password" autoComplete="off" />
</Field>
```

## rating

```tsx
import { Rating, RatingDisplay } from "@snootui/react";

<Rating legend="Rate Corner Café" name="stars" defaultValue={4} />
<RatingDisplay value={4.5} />
```

## rating/input

```tsx
import { Rating } from "@snootui/react";

<Rating legend="Rate Corner Café" name="stars" defaultValue={4} />
```

## rating/display

```tsx
import { RatingDisplay } from "@snootui/react";

<p className="sn-cluster">
  <RatingDisplay value={4.5} />
  <span>4.5 · 312 reviews</span>
</p>
```

## stat

```tsx
import { Stat } from "@snootui/react";

<Stat label="Spent this month" value="$2,418" delta="12% vs November" trend="up" tone="bad" />
```

## stat/row

```tsx
import { Stat } from "@snootui/react";

<div className="sn-grid" style={{ "--min": "180px" }}>
  <Stat label="Spent this month" value="$2,418" delta="12% vs November" trend="up" tone="bad" />
  <Stat label="Saved" value="$860" delta="8% vs November" trend="up" tone="good" />
  <Stat label="Subscriptions" value="7" delta="No change" />
</div>
```

## timeline

```tsx
import { Timeline, TimelineItem } from "@snootui/react";

<Timeline>
  <TimelineItem time="Dec 14" dateTime="2026-12-14" tone="ok">Refund received</TimelineItem>
</Timeline>
```

## timeline/basic

```tsx
import { Timeline, TimelineItem } from "@snootui/react";

<Timeline>
  <TimelineItem time="Dec 14" dateTime="2026-12-14" tone="ok">Refund of $42.00 received</TimelineItem>
  <TimelineItem time="Dec 12" dateTime="2026-12-12">Dispute opened with Book Nook</TimelineItem>
  <TimelineItem time="Dec 10" dateTime="2026-12-10" tone="negative">Duplicate charge flagged</TimelineItem>
  <TimelineItem time="Dec 9" dateTime="2026-12-09" tone="info">Card ending 4242 added</TimelineItem>
</Timeline>
```

## carousel

```tsx
import { Carousel, CarouselItem } from "@snootui/react";

<Carousel label="Offers">
  <CarouselItem label="1 of 2">…</CarouselItem>
  <CarouselItem label="2 of 2">…</CarouselItem>
</Carousel>
```

## carousel/basic

```tsx
import { Carousel, CarouselItem } from "@snootui/react";

<Carousel label="Offers">
  {offers.map((offer, i) => (
    <CarouselItem key={offer.id} as="section" className="sn-card" label={`${i + 1} of ${offers.length}`}>
      <h3 className="sn-card-title">{offer.title}</h3>
      <p>{offer.text}</p>
    </CarouselItem>
  ))}
</Carousel>
```

## carousel/peek

```tsx
import { Carousel, CarouselItem } from "@snootui/react";

<Carousel label="Categories" itemWidth="40%">
  {categories.map((c) => (
    <CarouselItem key={c.name} className="sn-stat" label={c.name}>
      <span className="sn-stat-label">{c.name}</span>
      <span className="sn-stat-value" data-numeric>{c.total}</span>
    </CarouselItem>
  ))}
</Carousel>
```

## steps

```tsx
import { Steps } from "@snootui/react";

<Steps aria-label="Sign-up progress" steps={["Account", "Bank", "Budgets", "Done"]} current={2} />
```

## steps/horizontal

```tsx
import { Steps } from "@snootui/react";

<Steps aria-label="Sign-up progress" steps={["Account", "Bank", "Budgets", "Done"]} current={2} />
```

## steps/vertical

```tsx
import { Steps } from "@snootui/react";

<Steps aria-label="Transfer progress" steps={["Requested", "Sent to bank", "Arrived"]} current={1} vertical />
```

## sidebar

```tsx
import { Shell, Sidebar, SidebarSection } from "@snootui/react";

<Shell>
  <Sidebar label="Main">
    <a href="/" aria-current="page">Overview</a>
    <SidebarSection title="Budgets" open>
      <a href="/budgets/groceries">Groceries</a>
    </SidebarSection>
  </Sidebar>
  <main>…</main>
</Shell>
```

## sidebar/basic

```tsx
import { Shell, Sidebar, SidebarLabel, SidebarSection } from "@snootui/react";

<Shell>
  <Sidebar label="Main">
    <a href="/" aria-current="page">Overview</a>
    <a href="/transactions">Transactions</a>
    <SidebarSection title="Budgets" open>
      <a href="/budgets/groceries">Groceries</a>
      <a href="/budgets/transport">Transport</a>
      <a href="/budgets/eating-out">Eating out</a>
    </SidebarSection>
    <SidebarLabel>Settings</SidebarLabel>
    <a href="/settings/accounts">Accounts</a>
    <a href="/settings/notifications">Notifications</a>
  </Sidebar>
  <main>
    <h3>Overview</h3>
  </main>
</Shell>
```

## scroll-area

```tsx
import { ScrollArea } from "@snootui/react";

<ScrollArea label="Recent activity" maxHeight="180px">…</ScrollArea>
```

## scroll-area/vertical

```tsx
import { ScrollArea, Timeline, TimelineItem } from "@snootui/react";

<ScrollArea label="Recent activity" maxHeight="180px">
  <Timeline style={{ padding: "var(--sn-space-3)" }}>
    {activity.map((a) => (
      <TimelineItem key={a.id} time={a.date}>{a.merchant}, {a.amount}</TimelineItem>
    ))}
  </Timeline>
</ScrollArea>
```

## scroll-area/horizontal

```tsx
import { Chip, ScrollArea } from "@snootui/react";

<ScrollArea label="Accounts" axis="x">
  <div className="sn-cluster" style={{ flexWrap: "nowrap", padding: "var(--sn-space-3)", inlineSize: "max-content" }}>
    {accounts.map((name) => <Chip key={name}>{name}</Chip>)}
  </div>
</ScrollArea>
```

## number-field

```tsx
import { NumberField } from "@snootui/react";

<div className="sn-field">
  <label htmlFor="guests">Guests</label>
  <NumberField id="guests" value={guests} min={1} max={12} onChange={(e) => setGuests(e.target.valueAsNumber)} />
</div>
```

## number-field/basic

```tsx
import { NumberField } from "@snootui/react";

<div className="sn-field" style={{ maxInlineSize: 200 }}>
  <label htmlFor="guests">Guests</label>
  <NumberField id="guests" defaultValue={2} min={1} max={12} />
</div>
```

## number-field/money

```tsx
import { NumberField } from "@snootui/react";

<div className="sn-field" style={{ maxInlineSize: 240 }}>
  <label htmlFor="budget">Monthly budget</label>
  <NumberField
    id="budget"
    defaultValue={120}
    min={0}
    step={5}
    inputMode="decimal"
    decreaseLabel="Decrease by 5"
    increaseLabel="Increase by 5"
  />
</div>
```

## file-upload

```tsx
import { FileDrop } from "@snootui/react";

<FileDrop id="receipts" name="receipts" multiple title="Drop receipts here, or browse" />
```

## file-upload/basic

```tsx
import { FileDrop } from "@snootui/react";

<FileDrop
  id="receipts"
  name="receipts"
  multiple
  accept="image/*,.pdf"
  title={<>Drop receipts here, or <u>browse</u></>}
  hint="PDF or images, up to 10 MB each"
  onChange={(e) => upload(e.target.files)}
/>
```

## tag-input

```tsx
import { TagInput } from "@snootui/react";

<TagInput label="Labels" name="labels" value={labels} onChange={setLabels} />
```

## tag-input/basic

```tsx
import { TagInput } from "@snootui/react";

<div className="sn-field" style={{ maxInlineSize: 420 }}>
  <label htmlFor="labels-input">Labels</label>
  <TagInput
    id="labels-input"
    label="Labels"
    name="labels"
    defaultValue={["groceries", "weekly"]}
    placeholder="Add a label…"
  />
</div>
```

## copy-button

```tsx
import { CopyButton } from "@snootui/react";

<CopyButton text="0123 4567 8901">Copy</CopyButton>
```

## copy-button/basic

```tsx
import { CopyButton } from "@snootui/react";

<div className="sn-stack" style={{ maxInlineSize: 420 }}>
  <div className="sn-input-group">
    <input id="account-number" defaultValue="0123 4567 8901" readOnly aria-label="Account number" />
    <CopyButton from="#account-number">Copy</CopyButton>
  </div>
  <div className="sn-cluster">
    <code id="install-cmd">pnpm add @snootui/core</code>
    <CopyButton variant="ghost" from="#install-cmd" copiedLabel="Copied!">Copy command</CopyButton>
  </div>
</div>
```

## combobox

```tsx
import { Combobox } from "@snootui/react";

<Combobox id="category" listLabel="Categories" options={categories} onChange={(e) => setCategory(e.target.value)} />
```

## combobox/basic

```tsx
import { Combobox } from "@snootui/react";

<div className="sn-field" style={{ maxInlineSize: 280 }}>
  <label htmlFor="category">Category</label>
  <Combobox
    id="category"
    listLabel="Categories"
    options={["Groceries", "Transport", "Eating out", "Entertainment", "Bills", "Health", "Shopping", "Travel", "Gifts", "Savings"]}
    emptyText="No matching category"
  />
</div>
```

## combobox/groups

```tsx
import { Combobox } from "@snootui/react";

// Groups are plain markup: render <div role="group"> blocks yourself, or flatten them.
<div className="sn-field" style={{ maxInlineSize: 280 }}>
  <label htmlFor="account">Pay from</label>
  <Combobox
    id="account"
    listLabel="Accounts"
    options={[
      { value: "Everyday", label: <>Everyday <span className="sn-listbox-hint">$2,140</span></>, keywords: "bank checking" },
      { value: "Bills", label: <>Bills <span className="sn-listbox-hint">$860</span></>, keywords: "bank" },
      { value: "Visa ending 4242", keywords: "card credit visa" },
      { value: "Debit ending 0005 (frozen)", keywords: "card debit", disabled: true },
    ]}
    emptyText="No matching account"
  />
</div>
```

## command-palette

```tsx
import { CommandGroup, CommandItem, CommandPalette } from "@snootui/react";

<CommandPalette id="palette">
  <CommandGroup id="pal-go" heading="Go to">
    <CommandItem href="/budgets" keywords="plan">Budgets</CommandItem>
  </CommandGroup>
</CommandPalette>
```

## command-palette/basic

```tsx
import { Button, CommandGroup, CommandItem, CommandPalette } from "@snootui/react";

<>
  <Button variant="secondary" onClick={() => (document.getElementById("palette") as HTMLDialogElement).showModal()}>
    Search… <kbd className="sn-kbd">⌘K</kbd>
  </Button>
  <CommandPalette id="palette">
    <CommandGroup id="pal-go" heading="Go to">
      <CommandItem href="/" keywords="home dashboard">Overview</CommandItem>
      <CommandItem href="/transactions" keywords="spending payments">Transactions</CommandItem>
      <CommandItem href="/budgets" keywords="plan">Budgets</CommandItem>
    </CommandGroup>
    <CommandGroup id="pal-do" heading="Actions">
      <CommandItem keywords="create add" shortcut="N" onClick={newTransaction}>New transaction</CommandItem>
      <CommandItem keywords="csv download" onClick={exportCsv}>Export to CSV</CommandItem>
      <CommandItem keywords="dark light theme" onClick={toggleScheme}>Switch colour scheme</CommandItem>
    </CommandGroup>
  </CommandPalette>
</>
```

## navigation-menu

```tsx
import { NavigationMenu } from "@snootui/react";

<NavigationMenu label="Product" items={[{ id: "nav-features", label: "Features", panel: <a href="/budgets">Budgets</a> }, { label: "Pricing", href: "/pricing" }]} />
```

## navigation-menu/basic

```tsx
import { NavigationMenu } from "@snootui/react";

<NavigationMenu
  label="Product"
  items={[
    {
      id: "nav-features",
      label: "Features",
      panel: (
        <>
          <a href="/budgets"><strong>Budgets</strong><span>Plan every month in minutes</span></a>
          <a href="/insights"><strong>Insights</strong><span>See where the money goes</span></a>
          <a href="/goals"><strong>Goals</strong><span>Save for what matters</span></a>
          <a href="/shared"><strong>Shared</strong><span>Budget with your household</span></a>
        </>
      ),
    },
    {
      id: "nav-learn",
      label: "Learn",
      columns: 1,
      panel: (
        <>
          <a href="/guides"><strong>Guides</strong><span>Step by step</span></a>
          <a href="/blog"><strong>Blog</strong><span>News and ideas</span></a>
        </>
      ),
    },
    { label: "Pricing", href: "/pricing" },
  ]}
/>
```

## tree-view

```tsx
import { TreeView } from "@snootui/react";

<TreeView label="Categories" items={tree} selected={selectedId} onClick={(e) => select(e.target.closest("[role=treeitem]")?.id)} />
```

## tree-view/basic

```tsx
import { TreeView } from "@snootui/react";

<TreeView
  label="Categories"
  selected="groceries"
  style={{ maxInlineSize: 320 }}
  items={[
    {
      id: "living",
      label: "Living",
      expanded: true,
      children: [
        { id: "groceries", label: "Groceries" },
        { id: "home", label: "Home", children: [{ id: "rent", label: "Rent" }, { id: "power", label: "Power" }] },
      ],
    },
    { id: "fun", label: "Fun", children: [{ id: "eating-out", label: "Eating out" }, { id: "travel", label: "Travel" }] },
    { id: "savings", label: "Savings" },
  ]}
/>
```

## resizable

```tsx
import { Split } from "@snootui/react";

// Remember the size: sn-resize bubbles with detail.value in %.
useEffect(() => {
  const save = (e: Event) => localStorage.setItem("split", String((e as CustomEvent).detail.value));
  document.addEventListener("sn-resize", save);
  return () => document.removeEventListener("sn-resize", save);
}, []);

<Split label="Resize accounts" initial={Number(localStorage.getItem("split") ?? 35)} min={20} max={70}>
  <section>Accounts</section>
  <section>Transactions</section>
</Split>
```

## resizable/horizontal

```tsx
import { Split } from "@snootui/react";

<Split label="Resize accounts" initial={35} min={20} max={70} className="sn-card" style={{ blockSize: 200, padding: 0 }}>
  <section style={{ padding: "var(--sn-space-4)" }}>
    <h3 className="sn-card-title">Accounts</h3>
  </section>
  <section style={{ padding: "var(--sn-space-4)" }}>
    <h3 className="sn-card-title">Transactions</h3>
  </section>
</Split>
```

## resizable/vertical

```tsx
import { Split } from "@snootui/react";

<Split label="Resize chart" vertical initial={50} min={25} max={75} className="sn-card" style={{ blockSize: 240, padding: 0 }}>
  <section style={{ padding: "var(--sn-space-4)" }}>Chart</section>
  <section style={{ padding: "var(--sn-space-4)" }}>Table</section>
</Split>
```
