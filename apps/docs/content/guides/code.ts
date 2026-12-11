import { codeBlock, dedent } from "../../render/html.ts";

/** A highlighted, copyable code block for guide pages. */
export const code = (src: string) => codeBlock(dedent(src));
