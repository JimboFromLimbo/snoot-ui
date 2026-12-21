/** Hand-written correct answers, one per task, following the docs examples. */
export const REFERENCE: Record<string, string> = {
  "confirm-dialog": `
    <button class="sn-button" data-variant="danger" commandfor="delete-budget" command="show-modal">Delete budget</button>
    <dialog class="sn-dialog" id="delete-budget" closedby="any" aria-labelledby="delete-title">
      <h2 id="delete-title">Delete this budget?</h2>
      <p>Its history stays in your transactions.</p>
      <form method="dialog" class="sn-dialog-actions">
        <button class="sn-button" data-variant="secondary" value="cancel">Cancel</button>
        <button class="sn-button" data-variant="danger" value="delete">Delete</button>
      </form>
    </dialog>`,
  "account-tabs": `
    <div class="sn-tabs" data-sn="tabs">
      <div role="tablist" aria-label="Account">
        <button role="tab" id="t-profile" aria-selected="true" aria-controls="p-profile">Profile</button>
        <button role="tab" id="t-billing" aria-selected="false" aria-controls="p-billing" tabindex="-1">Billing</button>
        <button role="tab" id="t-notes" aria-selected="false" aria-controls="p-notes" tabindex="-1">Notifications</button>
      </div>
      <div role="tabpanel" id="p-profile" aria-labelledby="t-profile">Profile</div>
      <div role="tabpanel" id="p-billing" aria-labelledby="t-billing" hidden>Billing</div>
      <div role="tabpanel" id="p-notes" aria-labelledby="t-notes" hidden>Notifications</div>
    </div>
    <script type="module">
      import { enhance } from "@snootui/core";
      enhance();
    </script>`,
  "signup-form": `
    <form class="sn-stack">
      <label class="sn-field"><span>Email address</span><input type="email" required autocomplete="email" /></label>
      <label class="sn-field"><span>Password</span><input type="password" required minlength="8" autocomplete="new-password" /></label>
      <label class="sn-choice"><input type="checkbox" class="sn-checkbox" required /> I accept the terms</label>
      <button class="sn-button">Create account</button>
    </form>`,
  "stat-cards": `
    <div class="sn-grid" style="--min: 220px">
      <section class="sn-card"><p class="sn-eyebrow">Spent</p><h3 class="sn-card-title">$1,284</h3></section>
      <section class="sn-card" data-tone="hero"><p class="sn-eyebrow">Saved</p><h3 class="sn-card-title">$640</h3></section>
      <section class="sn-card"><p class="sn-eyebrow">Income <span class="sn-badge">New</span></p><h3 class="sn-card-title">$4,200</h3></section>
    </div>`,
  "save-toast": `
    <button class="sn-button" id="save">Save</button>
    <script type="module">
      import { toast } from "@snootui/core";
      document.getElementById("save").addEventListener("click", () => toast("Saved"));
    </script>`,
  "themed-aside": `
    <main data-color-scheme="dark">
      <aside data-theme="terminal">
        <div class="sn-alert" role="status" data-tone="review">
          <div><p class="sn-alert-title">Heads up</p><p>Two bills are due tomorrow.</p></div>
        </div>
      </aside>
    </main>`,
  "faq-accordion": `
    <div>
      <details class="sn-accordion" name="faq" open><summary>Is it free?</summary><div>Yes, for one budget.</div></details>
      <details class="sn-accordion" name="faq"><summary>Can I share a budget?</summary><div>Yes, with your household.</div></details>
      <details class="sn-accordion" name="faq"><summary>Can I export my data?</summary><div>Yes, as CSV.</div></details>
    </div>`,
  "actions-menu": `
    <button class="sn-button" data-variant="secondary" popovertarget="actions" aria-haspopup="menu" style="anchor-name: --actions">Actions</button>
    <div class="sn-popover sn-menu" id="actions" popover role="menu" aria-label="Actions" style="position-anchor: --actions">
      <button role="menuitem">Rename</button>
      <button role="menuitem">Duplicate</button>
      <hr />
      <button role="menuitem" data-tone="negative">Delete</button>
    </div>
    <script type="module">
      import { enhance } from "@snootui/core";
      enhance();
    </script>`,
  "transactions-table": `
    <div class="sn-table-wrap" style="max-block-size: 160px">
      <table class="sn-table" data-sticky data-zebra>
        <caption>Recent transactions</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">Merchant</th><th scope="col" data-numeric>Amount</th></tr></thead>
        <tbody>
          <tr><td>Dec 12</td><td>Fresh Mart</td><td data-numeric>$54.20</td></tr>
          <tr><td>Dec 11</td><td>City Transit</td><td data-numeric>$3.60</td></tr>
          <tr><td>Dec 10</td><td>Book Nook</td><td data-numeric>$24.99</td></tr>
          <tr><td>Dec 9</td><td>Power Co.</td><td data-numeric>$88.10</td></tr>
        </tbody>
      </table>
    </div>`,
  "notification-settings": `
    <div class="sn-stack">
      <label class="sn-choice"><input type="checkbox" role="switch" class="sn-switch" checked /> Email notifications</label>
      <label class="sn-choice"><input type="checkbox" role="switch" class="sn-switch" /> Weekly summary</label>
    </div>`,
  "empty-invoices": `
    <div class="sn-empty">
      <span class="sn-empty-icon" aria-hidden="true">🧾</span>
      <h2 class="sn-empty-title">No invoices yet</h2>
      <p>Invoices you create show up here.</p>
      <button class="sn-button">Create invoice</button>
    </div>`,
  "category-combobox": `
    <div class="sn-field">
      <label for="category">Category</label>
      <div class="sn-combobox">
        <input class="sn-input" id="category" role="combobox" aria-controls="category-list" aria-expanded="false" aria-autocomplete="list" autocomplete="off" />
        <div class="sn-popover sn-listbox" id="category-list" role="listbox" aria-label="Categories" popover="manual">
          <div role="option">Groceries</div>
          <div role="option">Transport</div>
          <div role="option">Eating out</div>
          <div role="option">Bills</div>
          <div role="option">Health</div>
          <p class="sn-listbox-empty">No results</p>
        </div>
      </div>
    </div>
    <script type="module">
      import { enhance } from "@snootui/core";
      enhance();
    </script>`,
  "receipt-upload": `
    <div>
      <label class="sn-dropzone">
        <input type="file" id="receipts" name="receipts" multiple accept="image/*,.pdf" />
        <span class="sn-dropzone-title">Drop receipts here, or <u>browse</u></span>
        <span class="sn-dropzone-hint">PDF or images</span>
      </label>
      <output class="sn-dropzone-files" for="receipts"></output>
    </div>
    <script type="module">
      import { enhance } from "@snootui/core";
      enhance();
    </script>`,
  "budget-progress": `
    <div class="sn-stack">
      <div class="sn-progress" role="progressbar" aria-label="Groceries" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" style="--value: 40"><span></span></div>
      <div class="sn-progress" role="progressbar" aria-label="Eating out" aria-valuemin="0" aria-valuemax="100" aria-valuenow="90" data-tone="close" style="--value: 90"><span></span></div>
      <div class="sn-progress" role="progressbar" aria-label="Travel, over budget" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" data-tone="over" style="--value: 100"><span></span></div>
    </div>`,
  "dark-mode-switch": `
    <label class="sn-choice"><input type="checkbox" role="switch" class="sn-switch" id="dark" /> Dark mode</label>
    <script type="module">
      import { getColorScheme, setColorScheme } from "@snootui/core";
      const input = document.getElementById("dark");
      const scheme = getColorScheme();
      if (scheme !== "system") setColorScheme(scheme);
      input.checked = scheme === "dark";
      input.addEventListener("change", () => setColorScheme(input.checked ? "dark" : "light"));
    </script>`,
  "app-shell-page": `
    <div class="sn-shell">
      <nav class="sn-sidebar" aria-label="Main">
        <a href="/" aria-current="page">Overview</a>
        <a href="/transactions">Transactions</a>
        <a href="/settings">Settings</a>
      </nav>
      <main class="sn-stack">
        <h1>Overview</h1>
        <div class="sn-grid">
          <div class="sn-stat"><span class="sn-stat-label">Balance</span><span class="sn-stat-value" data-numeric>$3,210</span></div>
          <div class="sn-stat"><span class="sn-stat-label">Spent this month</span><span class="sn-stat-value" data-numeric>$1,284</span></div>
        </div>
        <div class="sn-table-wrap">
          <table class="sn-table">
            <caption>Recent transactions</caption>
            <thead><tr><th scope="col">Merchant</th><th scope="col" data-numeric>Amount</th></tr></thead>
            <tbody>
              <tr><td>Fresh Mart</td><td data-numeric>$54.20</td></tr>
              <tr><td>City Transit</td><td data-numeric>$3.60</td></tr>
              <tr><td>Book Nook</td><td data-numeric>$24.99</td></tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>`,
  "account-settings-page": `
    <div class="sn-tabs" data-sn="tabs">
      <div role="tablist" aria-label="Account settings">
        <button role="tab" id="t-profile" aria-selected="true" aria-controls="p-profile">Profile</button>
        <button role="tab" id="t-notes" aria-selected="false" aria-controls="p-notes" tabindex="-1">Notifications</button>
      </div>
      <div role="tabpanel" id="p-profile" aria-labelledby="t-profile">
        <form class="sn-stack" id="profile">
          <label class="sn-field"><span>Name</span><input name="name" autocomplete="name" required /></label>
          <button class="sn-button">Save</button>
        </form>
      </div>
      <div role="tabpanel" id="p-notes" aria-labelledby="t-notes" hidden>
        <label class="sn-choice"><input type="checkbox" role="switch" class="sn-switch" checked /> Email</label>
        <label class="sn-choice"><input type="checkbox" role="switch" class="sn-switch" /> Push</label>
      </div>
    </div>
    <script type="module">
      import { enhance, toast } from "@snootui/core";
      enhance();
      document.getElementById("profile").addEventListener("submit", (event) => {
        event.preventDefault();
        toast("Profile saved");
      });
    </script>`,
  "edit-convert-form": `
    <form class="sn-stack" action="/login" method="post">
      <label class="sn-field"><span>Email</span><input name="email" type="email" required /></label>
      <label class="sn-field"><span>Password</span><input name="password" type="password" required minlength="8" /></label>
      <label class="sn-choice"><input name="remember" type="checkbox" class="sn-checkbox" /> Remember me</label>
      <button class="sn-button" type="submit">Log in</button>
    </form>`,
  "edit-add-tab": `
    <div class="sn-tabs" data-sn="tabs">
      <div role="tablist" aria-label="Account">
        <button role="tab" id="tab-profile" aria-selected="true" aria-controls="panel-profile">Profile</button>
        <button role="tab" id="tab-billing" aria-selected="false" aria-controls="panel-billing" tabindex="-1">Billing</button>
        <button role="tab" id="tab-security" aria-selected="false" aria-controls="panel-security" tabindex="-1">Security</button>
      </div>
      <div role="tabpanel" id="panel-profile" aria-labelledby="tab-profile">Your name and photo.</div>
      <div role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" hidden>Your card ends in 4242.</div>
      <div role="tabpanel" id="panel-security" aria-labelledby="tab-security" hidden>Two-factor authentication is off.</div>
    </div>`,
  "edit-fix-dialog": `
    <button class="sn-button" data-variant="secondary" commandfor="remove-member-dialog" command="show-modal">Remove member</button>
    <dialog class="sn-dialog" id="remove-member-dialog" closedby="any" aria-labelledby="remove-title">
      <h2 id="remove-title">Remove Sam?</h2>
      <p>They lose access to this budget.</p>
      <form method="dialog" class="sn-dialog-actions">
        <button class="sn-button" data-variant="secondary" value="cancel">Cancel</button>
        <button class="sn-button" data-variant="danger" value="remove">Remove</button>
      </form>
    </dialog>`,
  "period-picker": `
    <fieldset class="sn-segmented">
      <legend>Period</legend>
      <label><input type="radio" name="period" value="week" />Week</label>
      <label><input type="radio" name="period" value="month" checked />Month</label>
      <label><input type="radio" name="period" value="year" />Year</label>
    </fieldset>`,
  "filter-sheet": `
    <button class="sn-button" data-variant="secondary" commandfor="filters" command="show-modal">Filters</button>
    <dialog class="sn-dialog" id="filters" data-side="right" closedby="any" aria-labelledby="filters-title">
      <form method="dialog" class="sn-stack">
        <h2 id="filters-title">Filters</h2>
        <fieldset class="sn-choice-group">
          <legend>Accounts</legend>
          <label class="sn-choice"><input type="checkbox" class="sn-checkbox" name="account" value="everyday" /> Everyday</label>
          <label class="sn-choice"><input type="checkbox" class="sn-checkbox" name="account" value="savings" /> Savings</label>
        </fieldset>
        <div class="sn-dialog-actions"><button class="sn-button" value="apply">Apply</button></div>
      </form>
    </dialog>`,
  "kpi-row": `
    <div class="sn-grid" style="--min: 180px">
      <div class="sn-stat">
        <span class="sn-stat-label">Revenue</span><span class="sn-stat-value" data-numeric>$48,200</span>
        <span class="sn-stat-delta" data-trend="up" data-tone="good">Up 12% since last month</span>
      </div>
      <div class="sn-stat">
        <span class="sn-stat-label">Costs</span><span class="sn-stat-value" data-numeric>$19,750</span>
        <span class="sn-stat-delta" data-trend="up" data-tone="bad">Up 8% since last month</span>
      </div>
      <div class="sn-stat">
        <span class="sn-stat-label">Customers</span><span class="sn-stat-value" data-numeric>1,204</span>
        <span class="sn-stat-delta">No change since last month</span>
      </div>
    </div>`,
  "copy-api-key": `
    <div class="sn-input-group">
      <input id="api-key" value="key_test_4f9a" readonly aria-label="API key" />
      <button class="sn-button" data-variant="secondary" data-size="compact" data-sn="copy" data-copy-from="#api-key" aria-live="polite">Copy</button>
    </div>
    <script type="module">
      import { enhance } from "@snootui/core";
      enhance();
    </script>`,
  "guest-stepper": `
    <div class="sn-field">
      <label for="guests">Guests</label>
      <div class="sn-input-group sn-number">
        <button type="button" data-step="-1" aria-label="Decrease" tabindex="-1">−</button>
        <input type="number" id="guests" value="2" min="1" max="10" />
        <button type="button" data-step="1" aria-label="Increase" tabindex="-1">+</button>
      </div>
    </div>
    <script type="module">
      import { enhance } from "@snootui/core";
      enhance();
    </script>`,
  "checkout-steps": `
    <ol class="sn-steps" aria-label="Checkout progress">
      <li>Basket</li>
      <li>Delivery</li>
      <li aria-current="step">Payment</li>
      <li>Confirm</li>
    </ol>`,
  "new-transaction-dialog": `
    <button class="sn-button" commandfor="new-transaction" command="show-modal">New transaction</button>
    <dialog class="sn-dialog" id="new-transaction" aria-labelledby="new-title">
      <form method="dialog" class="sn-stack">
        <h2 id="new-title">New transaction</h2>
        <div class="sn-field">
          <label for="amount">Amount</label>
          <div class="sn-input-group"><span aria-hidden="true">$</span><input id="amount" name="amount" inputmode="decimal" required /></div>
        </div>
        <label class="sn-field"><span>Category</span>
          <select name="category"><option>Groceries</option><option>Transport</option><option>Bills</option></select>
        </label>
        <label class="sn-field"><span>Date</span><input type="date" name="date" /></label>
        <div class="sn-dialog-actions">
          <button class="sn-button" data-variant="secondary" value="cancel" formnovalidate>Cancel</button>
          <button class="sn-button" value="save">Save</button>
        </div>
      </form>
    </dialog>`,
  "edit-field-error": `
    <form class="sn-stack" action="/signup" method="post">
      <label class="sn-field"><span>Name</span><input name="name" value="Sam Lee" required /></label>
      <label class="sn-field">
        <span>Email</span>
        <input name="email" type="email" value="sam@example.com" required aria-invalid="true" aria-describedby="email-error" />
        <span class="sn-field-hint" id="email-error">That email is already registered.</span>
      </label>
      <button class="sn-button">Sign up</button>
    </form>`,
};
