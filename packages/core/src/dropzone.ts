import { closest, on } from "./delegate.js";

/** "2.1 MB", "120 KB", "512 B". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * File drop zones. The file input covers its `.sn-dropzone` label, so clicking and dropping are
 * native; this adds what the platform has no hook for: data-dragover while a file is over the
 * zone, and the chosen files listed in an `<output class="sn-dropzone-files" for="input-id">`.
 */
export function dropzone(root?: Document | ShadowRoot | Element): () => void {
  const drag = (event: Event) => {
    const zone = closest(event, ".sn-dropzone");
    zone?.toggleAttribute("data-dragover", event.type === "dragenter");
  };
  const offs = [
    on("dragenter", drag, root),
    on("dragleave", drag, root),
    on("drop", drag, root),
    on(
      "change",
      (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || input.type !== "file" || !input.id) return;
        if (!input.closest(".sn-dropzone")) return;
        const output = input.ownerDocument.querySelector(
          `output.sn-dropzone-files[for~="${CSS.escape(input.id)}"]`,
        );
        if (!output) return;
        const items = Array.from(input.files ?? [], (file) => {
          const chip = input.ownerDocument.createElement("span");
          chip.className = "sn-chip";
          chip.textContent = `${file.name} · ${formatBytes(file.size)}`;
          return chip;
        });
        output.replaceChildren(...items);
      },
      root,
    ),
  ];
  return () => offs.forEach((off) => off());
}
