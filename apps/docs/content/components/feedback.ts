import type { ComponentDoc } from "../types.ts";

const INFO_ICON = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" stroke-width="2" /><rect x="9" y="8" width="2" height="7" rx="1" /><circle cx="10" cy="5.5" r="1.2" /></svg>`;

export const feedback: ComponentDoc[] = [
  {
    slug: "alert",
    title: "Alert",
    group: "Feedback",
    summary:
      "An inline message about the page or a task, in four tones. Slides in when added to the page.",
    js: "none",
    native: 'role="status" / role="alert"',
    tokens: ["alert"],
    examples: [
      {
        name: "tones",
        title: "Tones",
        html: `
          <div class="sn-stack">
            <div class="sn-alert" role="status" data-tone="info">
              ${INFO_ICON}
              <div>
                <p class="sn-alert-title">Sync scheduled</p>
                <p>Your accounts refresh every morning at 6am.</p>
              </div>
            </div>
            <div class="sn-alert" role="status" data-tone="ok">All bills are paid this month.</div>
            <div class="sn-alert" role="status" data-tone="review">3 transactions need a category.</div>
            <div class="sn-alert" role="alert" data-tone="negative">Could not reach your bank. We will try again in 10 minutes.</div>
          </div>`,
      },
    ],
    react: `
      import { Alert } from "@snootui/react";

      <Alert tone="info" title="Sync scheduled"><p>Your accounts refresh at 6am.</p></Alert>
      <Alert tone="negative" urgent>Could not reach your bank.</Alert>`,
    a11y: [
      '<code>role="status"</code> is announced politely; reserve <code>role="alert"</code> (React: <code>urgent</code>) for what needs attention now.',
      "Live regions announce changes: insert the alert, or its text, after the page has loaded.",
    ],
  },
  {
    slug: "toast",
    title: "Toast",
    group: "Feedback",
    summary:
      "A short confirmation that disappears on its own. Errors stay until dismissed. Created from JavaScript.",
    js: "api",
    tokens: ["toast"],
    examples: [
      {
        name: "basic",
        title: "Toasts",
        html: `
          <div class="sn-cluster">
            <button class="sn-button" data-variant="secondary" data-demo-toast="Saved">Show toast</button>
            <button class="sn-button" data-variant="secondary" data-demo-toast="Task deleted" data-demo-action="Undo">With undo</button>
            <button class="sn-button" data-variant="danger" data-demo-toast="Could not sync. Try again." data-demo-tone="error">Error toast</button>
          </div>`,
        code: `
          import { toast } from "@snootui/core";

          toast("Saved");
          toast("Task deleted", { action: { label: "Undo", onClick: restore } });
          toast("Could not sync. Try again.", { tone: "error" }); // stays, with a close button
          const t = toast("Uploading…", { duration: 0 }); // stays until t.dismiss()`,
      },
    ],
    react: `
      import { toast } from "@snootui/react"; // re-exported from @snootui/core

      <Button onClick={() => toast("Saved")}>Save</Button>`,
    a11y: [
      "Messages are read out through live regions that exist before the first toast, so the first one is announced too. Errors are assertive; everything else is polite.",
      "Errors never time out: they keep a close button until dismissed. Any other toast can opt in with <code>dismissible: true</code>.",
      "Timers pause while the pointer or keyboard focus is on a toast, so nobody loses a message they are reading (WCAG 2.2.1).",
      "Never put the only copy of important information, or the only way to undo, in a toast. At most three are shown; the oldest leaves first.",
    ],
  },
  {
    slug: "progress",
    title: "Progress",
    group: "Feedback",
    summary:
      "How far a task or budget has got. The fill scales on the compositor, so frequent updates never cause layout.",
    js: "none",
    native: 'role="progressbar"',
    tokens: ["progress"],
    examples: [
      {
        name: "tones",
        title: "Tones and sizes",
        html: `
          <div class="sn-stack">
            <div class="sn-progress" role="progressbar" aria-label="Groceries" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" style="--value: 40"><span></span></div>
            <div class="sn-progress" role="progressbar" aria-label="Eating out" aria-valuemin="0" aria-valuemax="100" aria-valuenow="86" data-tone="close" style="--value: 86"><span></span></div>
            <div class="sn-progress" role="progressbar" aria-label="Travel" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" data-tone="over" data-size="big" style="--value: 100"><span></span></div>
          </div>`,
      },
      {
        name: "live",
        title: "Updating",
        note: "<code>setProgress(el, value)</code> writes one custom property and the ARIA value.",
        html: `
          <div class="sn-stack">
            <div class="sn-progress" id="live-progress" role="progressbar" aria-label="Budget used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" style="--value: 62"><span></span></div>
            <input type="range" class="sn-slider" min="0" max="120" value="62" style="--value: 51.67" aria-label="Set progress" data-demo-progress="live-progress" />
          </div>`,
        code: `
          import { setProgress } from "@snootui/core";

          setProgress(document.querySelector("#budget"), 62);`,
      },
    ],
    react: `
      import { Progress } from "@snootui/react";

      <Progress value={62} label="Budget used" tone="close" />`,
    a11y: [
      "Always give it a name (<code>aria-label</code>) and keep <code>aria-valuenow</code> current.",
    ],
  },
  {
    slug: "meter",
    title: "Meter",
    group: "Feedback",
    summary:
      "A value inside a known range, like storage used. Its colour follows the native low, high and optimum regions.",
    js: "none",
    native: "<meter>",
    tokens: ["meter"],
    examples: [
      {
        name: "regions",
        title: "Regions",
        note: 'With <code>optimum="0"</code>, low values are good: green, then yellow past <code>low</code>, orange past <code>high</code>.',
        html: `
          <div class="sn-stack" style="max-width: 360px">
            <meter class="sn-meter" min="0" max="100" low="60" high="85" optimum="0" value="42" aria-label="Storage, 42%"></meter>
            <meter class="sn-meter" min="0" max="100" low="60" high="85" optimum="0" value="72" aria-label="Storage, 72%"></meter>
            <meter class="sn-meter" min="0" max="100" low="60" high="85" optimum="0" value="94" aria-label="Storage, 94%"></meter>
          </div>`,
      },
    ],
    react: `
      import { Meter } from "@snootui/react";

      <Meter min={0} max={100} low={60} high={85} optimum={0} value={72} aria-label="Storage" />`,
    a11y: ["Use Progress for task completion and Meter for a measurement within a range."],
  },
  {
    slug: "spinner",
    title: "Spinner",
    group: "Feedback",
    summary:
      "An indeterminate busy indicator. Rotation is transform-only; under reduced motion it slows down instead of stopping.",
    js: "none",
    tokens: ["spinner"],
    examples: [
      {
        name: "sizes",
        title: "Sizes",
        html: `
          <div class="sn-cluster">
            <span class="sn-spinner" data-size="s" role="status" aria-label="Loading"></span>
            <span class="sn-spinner" role="status" aria-label="Loading"></span>
            <span class="sn-spinner" data-size="l" role="status" aria-label="Loading"></span>
          </div>`,
      },
    ],
    react: `
      import { Spinner } from "@snootui/react";

      <Spinner label="Loading transactions" size="l" />`,
    a11y: ['<code>role="status"</code> with a label announces that something is loading.'],
  },
  {
    slug: "skeleton",
    title: "Skeleton",
    group: "Feedback",
    summary:
      "A placeholder shaped like content that is on its way. The shimmer pauses under reduced motion.",
    js: "none",
    tokens: ["skeleton"],
    examples: [
      {
        name: "lines",
        title: "Lines",
        html: `
          <div class="sn-stack" style="--gap: 8px">
            <div class="sn-skeleton" style="--h: 20px"></div>
            <div class="sn-skeleton" style="--h: 20px; width: 70%"></div>
            <div class="sn-skeleton" style="--h: 20px; width: 40%"></div>
          </div>`,
      },
    ],
    react: `
      import { Skeleton } from "@snootui/react";

      <Skeleton height={20} />`,
    a11y: [
      'Skeletons are <code>aria-hidden</code>. Mark the region being loaded with <code>aria-busy="true"</code>.',
    ],
  },
  {
    slug: "badge",
    title: "Badge",
    group: "Feedback",
    summary: "A count or a dot, on its own or pinned to the corner of a control.",
    js: "none",
    tokens: ["badge"],
    examples: [
      {
        name: "pinned",
        title: "Counts and dots",
        html: `
          <div class="sn-cluster" style="--gap: 20px">
            <span class="sn-badge-host">
              <button class="sn-button" data-variant="icon" aria-label="Inbox">✉</button>
              <span class="sn-badge" data-numeric>4<span class="sn-visually-hidden"> unread</span></span>
            </span>
            <span class="sn-badge-host">
              <button class="sn-button" data-variant="icon" aria-label="Alerts, new activity">🔔</button>
              <span class="sn-badge"></span>
            </span>
            <span class="sn-badge" data-numeric>128</span>
            <span class="sn-badge" data-tone="neutral" data-numeric>12</span>
          </div>`,
      },
    ],
    react: `
      import { Badge, BadgeHost, Button } from "@snootui/react";

      <BadgeHost>
        <Button variant="icon" aria-label="Inbox">✉</Button>
        <Badge>4<span className="sn-visually-hidden"> unread</span></Badge>
      </BadgeHost>`,
    a11y: [
      'A number alone means little: add hidden text ("unread") or put the meaning in the control\'s label.',
    ],
  },
  {
    slug: "chip",
    title: "Chip",
    group: "Feedback",
    summary: "A read-only status label. Not clickable.",
    js: "none",
    tokens: ["chip"],
    examples: [
      {
        name: "tones",
        title: "Tones",
        html: `
          <div class="sn-cluster">
            <span class="sn-chip">Draft</span>
            <span class="sn-chip" data-tone="review">Needs review</span>
            <span class="sn-chip" data-tone="ok">Paid</span>
            <span class="sn-chip" data-tone="negative">Overdue</span>
            <span class="sn-chip" data-tone="info">Synced</span>
          </div>`,
      },
    ],
    react: `
      import { Chip } from "@snootui/react";

      <Chip tone="ok">Paid</Chip>`,
    a11y: ["Colour is never the only signal: the text says the status."],
  },
];
