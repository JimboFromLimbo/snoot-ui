import { actions } from "./components/actions.ts";
import { content } from "./components/content.ts";
import { feedback } from "./components/feedback.ts";
import { forms } from "./components/forms.ts";
import { layoutDocs } from "./components/layout.ts";
import { navigation } from "./components/navigation.ts";
import { overlays } from "./components/overlays.ts";
import { gettingStarted } from "./guides/getting-started.ts";
import { motion } from "./guides/motion.ts";
import { performance } from "./guides/performance.ts";
import { theming } from "./guides/theming.ts";
import type { ComponentDoc, Group, Guide } from "./types.ts";

export const GROUPS: Group[] = [
  "Actions",
  "Forms",
  "Feedback",
  "Content",
  "Navigation",
  "Overlays",
  "Layout",
];

export const components: ComponentDoc[] = [
  ...actions,
  ...forms,
  ...feedback,
  ...content,
  ...navigation,
  ...overlays,
  ...layoutDocs,
];

export const guides: Guide[] = [gettingStarted, theming, motion, performance];
