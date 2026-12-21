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
};
