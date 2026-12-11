/** One live example: rendered as-is in the preview, shown as code underneath. */
export type Example = {
  /** Stable id, unique on its page: anchors, tests and screenshots use it. */
  name: string;
  title: string;
  html: string;
  /** Code to show instead of `html` (e.g. the JS call behind a demo button). */
  code?: string;
  /** Short HTML note under the title. */
  note?: string;
  /** Extra class on the preview box, e.g. "docs-preview--tall". */
  preview?: string;
};

export type Group =
  | "Actions"
  | "Forms"
  | "Feedback"
  | "Content"
  | "Navigation"
  | "Overlays"
  | "Layout";

export type ComponentDoc = {
  slug: string;
  title: string;
  group: Group;
  /** One or two sentences, plain text. */
  summary: string;
  /** Does it need @snootui/core's enhance()? */
  js: "none" | "enhance" | "api";
  /** The platform feature doing the work, shown as a badge. */
  native?: string;
  examples: Example[];
  react?: string;
  /** Keys of packages/tokens/src/components.json whose tokens this component reads. */
  tokens?: string[];
  /** Accessibility notes, HTML allowed. */
  a11y?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  summary: string;
  /** Page body, HTML. */
  body: string;
};
