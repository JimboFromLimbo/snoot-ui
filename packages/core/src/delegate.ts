/**
 * Event delegation. Every behaviour registers a handler here instead of adding listeners to
 * elements, so a page with 1,000 tabs or buttons costs one listener per event type, and
 * elements added later (SPA navigation, innerHTML, framework renders) work with no rescan.
 */

export type Handler<E extends Event = Event> = (event: E) => void;
type Root = Document | ShadowRoot | Element;
type Entry = { handlers: Set<Handler>; dispatch: Handler };

const roots = new WeakMap<Root, Map<string, Entry>>();

/**
 * Listen for `type` on `root` (default: document). Returns a disposer.
 * The real listener is added once per root, type and phase, and removed when its last handler
 * goes. `capture` reaches events that do not bubble, such as a popover's `toggle`.
 */
export function on<K extends keyof DocumentEventMap>(
  type: K,
  handler: Handler<DocumentEventMap[K]>,
  root?: Root,
  capture?: boolean,
): () => void;
export function on(type: string, handler: Handler, root?: Root, capture = false): () => void {
  const target = root ?? document;
  const key = capture ? `${type}!` : type;
  let registry = roots.get(target);
  if (!registry) roots.set(target, (registry = new Map()));
  let entry = registry.get(key);
  if (!entry) {
    const handlers = new Set<Handler>();
    // Snapshot so a handler that unregisters mid-dispatch does not skip its neighbour.
    const dispatch = (event: Event) => {
      for (const h of Array.from(handlers)) h(event);
    };
    entry = { handlers, dispatch };
    registry.set(key, entry);
    target.addEventListener(type, dispatch, capture);
  }
  const { handlers, dispatch } = entry;
  handlers.add(handler);
  return () => {
    if (!handlers.delete(handler) || handlers.size > 0) return;
    target.removeEventListener(type, dispatch, capture);
    registry.delete(key);
  };
}

/** Closest ancestor of the event target matching `selector`, or null. */
export function closest<T extends Element = HTMLElement>(event: Event, selector: string): T | null {
  const target = event.target;
  return target instanceof Element ? (target.closest(selector) as T | null) : null;
}
